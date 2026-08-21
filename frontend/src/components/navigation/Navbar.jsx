import MobileTopBar from "./MobileTopBar";
import BottomNav from "./BottomNav";
import DesktopNav from "./DesktopNav";

const Navbar = () => {
  return (
    <>
      <MobileTopBar />
      <DesktopNav />
      <BottomNav />
    </>
  );
};

export default Navbar;
