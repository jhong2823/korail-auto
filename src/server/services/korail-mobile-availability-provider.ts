import type { AvailabilityProvider, AvailabilitySearch, AvailableTrain, SeatType } from "./availability-provider.js";

type KorailScheduleResponse = {
  strResult?: string;
  h_msg_cd?: string;
  h_msg_txt?: string;
  errCode?: string;
  errMsg?: string;
  trn_infos?: {
    trn_info?: KorailTrainInfo | KorailTrainInfo[];
  };
};

type KorailTrainInfo = {
  h_trn_no?: string;
  h_dpt_tm?: string;
  h_arv_tm?: string;
  h_gen_rsv_cd?: string;
  h_spe_rsv_cd?: string;
};

const stationNames: Record<string, string> = {
  SEOUL: "서울",
  YONGSAN: "용산",
  GWANGMYEONG: "광명",
  DAEJEON: "대전",
  DONGDAEGU: "동대구",
  BUSAN: "부산",
  GWANGJU_SONGJEONG: "광주송정",
  MOKPO: "목포",
  GANGNEUNG: "강릉",
};

export class KorailMobileAvailabilityProvider implements AvailabilityProvider {
  async search(search: AvailabilitySearch): Promise<AvailableTrain[]> {
    const departureStation = stationNames[search.departureStationCode];
    const arrivalStation = stationNames[search.arrivalStationCode];

    if (!departureStation || !arrivalStation) {
      throw new Error("Unsupported station for Korail mobile provider.");
    }

    const response = await fetch("https://www.letskorail.com/classes/com.korail.mobile.seatMovie.ScheduleView", {
      method: "POST",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        origin: "https://www.letskorail.com",
        referer: "https://www.letskorail.com/ticket/main",
        "user-agent": "Mozilla/5.0",
      },
      body: buildRequestBody(search, departureStation, arrivalStation),
      redirect: "follow",
    });

    const payload = (await response.json()) as KorailScheduleResponse;

    if (payload.errCode || payload.strResult === "FAIL") {
      throw new Error(payload.errMsg ?? payload.h_msg_txt ?? payload.h_msg_cd ?? "Korail schedule search failed.");
    }

    const trainInfo = payload.trn_infos?.trn_info;
    const trains = Array.isArray(trainInfo) ? trainInfo : trainInfo ? [trainInfo] : [];

    return trains.flatMap((train) => toAvailableTrains(train, search.seatType));
  }
}

function buildRequestBody(search: AvailabilitySearch, departureStation: string, arrivalStation: string): URLSearchParams {
  const body = new URLSearchParams({
    Device: "AD",
    Version: "210222001",
    Key: "korail1234567890",
    radJobId: "1",
    selGoTrain: "100",
    txtGoAbrdDt: search.departureDate.replaceAll("-", ""),
    txtGoEnd: arrivalStation,
    txtGoHour: `${search.timeFrom.replace(":", "")}00`,
    txtGoStart: departureStation,
    txtMenuId: "11",
    txtPsgFlg_1: String(search.passengerCount),
    txtPsgFlg_2: "0",
    txtPsgFlg_3: "0",
    txtPsgFlg_4: "0",
    txtPsgFlg_5: "0",
    txtSeatAttCd_2: "000",
    txtSeatAttCd_3: "000",
    txtSeatAttCd_4: "015",
    txtTrnGpCd: "100",
    adjStnScdlOfrFlg: "N",
    ebizCrossCheck: "N",
    rtYn: "N",
    srtCheckYn: "N",
  });

  return body;
}

function toAvailableTrains(train: KorailTrainInfo, requestedSeatType: SeatType): AvailableTrain[] {
  const trainNo = train.h_trn_no ?? "KTX";
  const departureTime = formatTime(train.h_dpt_tm);
  const arrivalTime = formatTime(train.h_arv_tm);
  const available: AvailableTrain[] = [];

  if (requestedSeatType !== "first" && isSeatAvailable(train.h_gen_rsv_cd)) {
    available.push({ trainNo, departureTime, arrivalTime, seatType: "standard" });
  }

  if (requestedSeatType !== "standard" && isSeatAvailable(train.h_spe_rsv_cd)) {
    available.push({ trainNo, departureTime, arrivalTime, seatType: "first" });
  }

  return available;
}

function isSeatAvailable(value: string | undefined): boolean {
  return value === "11" || value === "21";
}

function formatTime(value: string | undefined): string {
  if (!value || value.length < 4) {
    return "00:00";
  }

  return `${value.slice(0, 2)}:${value.slice(2, 4)}`;
}
