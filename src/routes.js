// Material Dashboard 2 React layouts
import Dashboard from "layouts/dashboard";
import SignIn from "layouts/authentication/sign-in";
// @mui icons
import PhoneInTalkIcon from "@mui/icons-material/PhoneInTalk";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import Icon from "@mui/material/Icon";
import ArticleIcon from "@mui/icons-material/Article";
import Users from "layouts/tables/Users";
import Vendors from "layouts/tables/vendormanagement";

// Define routes
const routes = [
  {
    type: "collapse",
    name: "Dashboard",
    key: "dashboard",
    icon: <Icon fontSize="small">dashboard</Icon>,
    route: "/dashboard",
    component: <Dashboard />,
  },
  // {
  //   type: "collapse",
  //   name: "User",
  //   key: "User",
  //   icon: <Icon fontSize="small">people</Icon>,
  //   route: "/users",
  //   component: <Users />,
  // },
  {
    type: "collapse",
    name: "Vendor",
    key: "Vendor",
    icon: <Icon fontSize="small">people</Icon>,
    route: "/vendor",
    component: <Vendors />,
  },
  {
    route: "/authentication/sign-in",
    component: <SignIn />,
  },
];

export default routes;
