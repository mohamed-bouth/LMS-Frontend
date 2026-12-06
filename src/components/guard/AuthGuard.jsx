import { Navigate, Outlet } from "react-router";
import { useSelector } from "react-redux";
import { selectUser } from "../../features/auth/store/authSlice.js";

function AuthGuard() {
    const user = useSelector(selectUser);

    if (!user) {
        return <Navigate to={"/login"} />;
    }

    return <Outlet />;
}

export default AuthGuard;