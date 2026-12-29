import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { getUserSession } from '../utils/userSession'
const roleHome = {
    employee: '/dashboard',
    manager: '/manager/dashboard',
    admin: '/admin/dashboard'
}

function RequireRole({allowedRoles, children}) {
    const {token, user} =getUserSession();
    const location = useLocation();
    const role = user?.role?.toLowerCase();

    if(!token || !role ){
        return <Navigate to="/login" replace state={{from: location}}/>

    }

    if(!allowedRoles.includes(role)){
        return <Navigate to={roleHome[role] || '/login'} replace/>
    }
    return children;
}

export default RequireRole;
