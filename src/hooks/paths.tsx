
import Home from "../pages/Home";
import Menu from "../pages/Menu";
import ServiceMore from "../pages/ServiceMore";
import Services from "../pages/Services";
import Settings from "../pages/Settings";
import NotFound from "../pages/NotFound";
import { Store } from "@/pages/Store/Store";
import ProductDetailPage from "@/pages/Store/ProductDetailPage";
import path from "path";

export const paths = {
  home: "/",
  setting: "/settings",
  menu: "/menu",
  store: "/store",
  services: "/services",
  serviceSingle: "/services/:id",
  productdetails: "product/:id",
  notfound: "*",
};

export const RoutesList = [
  {
    id: 1,
    path: paths.home,
    element: <Home />,
  },
  {
    id: 2,
    path: paths.setting,
    element: <Settings />,
  },
  {
    id: 3,
    path: paths.menu,
    element: <Menu />,
  },
  {
    id: 4,
    path: paths.services,
    element: <Services />,
  },
  {
    id: 5,
    path: paths.serviceSingle,
    element: <ServiceMore />,
  },
  {
    id: 6,
    path: paths.store,
    element: <Store />,
  },
  {
    id: 7,
    path: paths.notfound,
    element: <NotFound />,
  },
  {
    id:8,
    path: paths.productdetails,
    element: <ProductDetailPage/>
  }
]

