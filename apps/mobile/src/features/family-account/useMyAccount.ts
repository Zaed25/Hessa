import { useQuery } from "../../data/provider";

/** The signed-in family or student account (round 5a). */
export const useMyAccount = () => useQuery("my-account", (r) => r.account.me());
