import Recharge from "./recharge.routes";
import Categories from "./categories.routes";
import Operators from "./operators.routes";
import Providers from "./providers.routes";

export default [
  { route: "/recharge", router: Recharge },
  { route: "/category", router: Categories },
  { route: "/operator", router: Operators },
  { route: "/provider", router: Providers },
];
