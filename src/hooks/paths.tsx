import Home from "../pages/Home";
import Menu from "../pages/Menu";
import ServiceMore from "../pages/ServiceMore";
import Services from "../pages/Services";
import NotFound from "../pages/NotFound";
import { Store } from "@/pages/Store/Store";
import ProductDetailPage from "@/pages/Store/ProductDetailPage";
import Profile from "@/pages/Profile";
import Register from "@/pages/Register";
// Cart page import qilish kerak bo'lsa
// import Cart from "@/pages/Cart";

export const paths = {
  home: "/",
  setting: "/settings",
  menu: "/menu",
  store: "/store",
  services: "/services",
  serviceSingle: "/services/:id",
  productdetails: "/product/:id", // Bu yerda / yetishmayotgan edi
  cart: "/cart", // Cart route qo'shdim
  profile: "/profile",
  register: "/register",
  notfound: "*",
};

export const RoutesList = [
  {
    id: 1,
    path: paths.home,
    element: <Home />,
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
    path: paths.productdetails,
    element: <ProductDetailPage />
  },
  // Cart page qo'shish kerak bo'lsa
  // {
  //   id: 8,
  //   path: paths.cart,
  //   element: <Cart />
  // },
  {
    id: 9,
    path: paths.notfound,
    element: <NotFound />,
  },
  {
    id: 10,
    path: paths.profile,
    element: <Profile />,
  },
  {
    id: 11,
    path: paths.register,
    element: <Register />,
  },
  
];