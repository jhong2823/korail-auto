import { z } from "zod";

import { stations } from "../data/stations.js";
import { publicProcedure, router } from "../_core/trpc.js";

export const stationsRouter = router({
  list: publicProcedure
    .input(z.object({ popularOnly: z.boolean().default(false) }).default({ popularOnly: false }))
    .query(({ input }) => stations.filter((station) => !input.popularOnly || station.popular)),

  search: publicProcedure
    .input(z.object({ query: z.string().trim().min(1) }))
    .query(({ input }) => {
      const query = input.query.toLowerCase();

      return stations.filter((station) => {
        const searchableText = [station.code, station.name, ...station.aliases].join(" ").toLowerCase();
        return searchableText.includes(query);
      });
    }),
});
