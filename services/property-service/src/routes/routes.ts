import propertyRouter from "./property.routes";
import stateRouter from "./state.routes";
import districtRouter from "./district.routes";

export default [
  {
    route: "/property",
    router: propertyRouter,
  },
  {
    route: "/location/state",
    router: stateRouter,
  },
  {
    route: "/location/district",
    router: districtRouter,
  },
];
