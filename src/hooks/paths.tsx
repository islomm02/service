import Comments from "../pages/Comments"
import Home from "../pages/Home"
import Menu from "../pages/Menu"
import ServiceMore from "../pages/ServiceMore"
import Services from "../pages/Services"
import Profile from "../pages/Profile"

export const paths = {
    home: "/",
    profile: '/profile',
    menu: "/menu",
    store: "/store",
    services: "/services",
    serviceSingle: "/services/:id",
    servicesComments: "/services/:id/comments",
    notofund: "*"
}



export const RoutesList = [
    {
        id: 1,
        path: paths.home,
        element: <Home/>
    },
    {
        id: 2,
        path: paths.profile,
        element: <Profile/>
    },
    {
        id: 3,
        path: paths.menu,
        element: <Menu/>
    },
    {
        id: 4,
        path: paths.services,
        element: <Services/>
    },
    {
        id: 5,
        path: paths.serviceSingle,
        element: <ServiceMore/>
    },
    {
        id: 6,
        path: paths.store,
        element: <Menu/>
    },
    {
        id: 7,
        path: paths.servicesComments,
        element: <Comments/>
    }
]