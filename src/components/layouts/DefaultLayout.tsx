import AppBar from "./AppBar";
import Header from "./Header";
import { Outlet } from "react-router-dom";

export default function DefaultLayout() {
  return (
    <>
      <Header />
      <AppBar />
      <main className=" bg-white">
        <Outlet />
      </main>
    </>
  );
}
