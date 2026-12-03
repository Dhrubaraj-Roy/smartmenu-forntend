import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { routes } from "@/router/routes";

const browserRouter = createBrowserRouter(routes);

const Router = () => {
  return <RouterProvider router={browserRouter} />;
};

export default Router;
