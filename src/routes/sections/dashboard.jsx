import { lazy, Suspense } from 'react';
import { Outlet } from 'react-router-dom';

import { CONFIG } from 'src/config-global';
import { DashboardLayout } from 'src/layouts/dashboard';

import { LoadingScreen } from 'src/components/loading-screen';

import { AuthGuard } from 'src/auth/guard';
// menu
const MenuCreatePage = lazy(() => import('src/pages/dashboard/menu/new'));
const MenuListPage = lazy(() => import('src/pages/dashboard/menu/list'));
const MenuEditPage = lazy(() => import('src/pages/dashboard/menu/edit'));

// role
const RoleCreatePage = lazy(() => import('src/pages/dashboard/role/new'));
const RoleListPage = lazy(() => import('src/pages/dashboard/role/list'));
const RoleEditPage = lazy(() => import('src/pages/dashboard/role/edit'));
const RoleDetailsPage = lazy(() => import('src/pages/dashboard/role/details'));

// Branch 
const BranchCreatePage = lazy(() => import('src/pages/dashboard/branch/new'));
const BranchListPage = lazy(() => import('src/pages/dashboard/branch/list'));
const BranchEditPage = lazy(() => import('src/pages/dashboard/branch/edit'));


// Department Master
const DepartmentCreatePage = lazy(() => import('src/pages/dashboard/department/new'));
const DepartmentListPage = lazy(() => import('src/pages/dashboard/department/list'));
const DepartmentEditPage = lazy(() => import('src/pages/dashboard/department/edit'));

// Designation Master
const DesignationCreatePage = lazy(() => import('src/pages/dashboard/designation/new'));
const DesignationListPage = lazy(() => import('src/pages/dashboard/designation/list'));
const DesignationEditPage = lazy(() => import('src/pages/dashboard/designation/edit'));


// Employee
const EmployeeCreatePage = lazy(() => import('src/pages/dashboard/employee/new'));
const EmployeeListPage = lazy(() => import('src/pages/dashboard/employee/list'));
const EmployeeEditPage = lazy(() => import('src/pages/dashboard/employee/edit'));
const EmployeeDetailsPage = lazy(() => import('src/pages/dashboard/employee/details'));

// Profile
const ProfileDetailsPage = lazy(() => import('src/pages/dashboard/profile/details'));

// Dealer
const DealerCreatePage = lazy(() => import('src/pages/dashboard/dealer/new'));
const DealerListPage = lazy(() => import('src/pages/dashboard/dealer/list'));
const DealerEditPage = lazy(() => import('src/pages/dashboard/dealer/edit'));

// Sub Dealer
const SubDealerCreatePage = lazy(() => import('src/pages/dashboard/sub_dealer/new'));
const SubDealerListPage = lazy(() => import('src/pages/dashboard/sub_dealer/list'));
const SubDealerEditPage = lazy(() => import('src/pages/dashboard/sub_dealer/edit'));


// ----------------------------------------------------------------------

// Overview
const IndexPage = lazy(() => import('src/pages/dashboard'));

// ----------------------------------------------------------------------

const layoutContent = (
  <DashboardLayout>
    <Suspense fallback={<LoadingScreen />}>
      <Outlet />
    </Suspense>
  </DashboardLayout>
);

export const dashboardRoutes = [
  {
    path: 'dashboard',
    element: CONFIG.auth.skip ? <>{layoutContent}</> : <AuthGuard>{layoutContent}</AuthGuard>,
    children: [
      { element: <IndexPage />, index: true },
      { path: 'menu/list', element: <MenuListPage /> },
      { path: 'menu/new', element: <MenuCreatePage /> },
      { path: 'menu/edit/:id', element: <MenuEditPage /> },
      { path: 'role/list', element: <RoleListPage /> },
      { path: 'role/edit/:id', element: <RoleEditPage /> },
      { path: 'role/details/:id', element: <RoleDetailsPage /> },
      { path: 'role/new', element: <RoleCreatePage /> },
      { path: 'branch/list', element: <BranchListPage /> },
      { path: 'branch/new', element: <BranchCreatePage /> },
      { path: 'branch/edit/:id', element: <BranchEditPage /> },
      { path: 'department/list', element: <DepartmentListPage /> },
      { path: 'department/new', element: <DepartmentCreatePage /> },
      { path: 'department/edit/:id', element: <DepartmentEditPage /> },
      { path: 'designation/:list', element: <DesignationListPage /> },
      { path: 'designation/new', element: <DesignationCreatePage /> },
      { path: 'designation/edit/:id', element: <DesignationEditPage /> },
      { path: 'employee/list', element: <EmployeeListPage /> },
      { path: 'employee/new', element: <EmployeeCreatePage /> },
      { path: 'employee/edit/:id', element: <EmployeeEditPage /> },
      { path: 'employee/details/:id', element: <EmployeeDetailsPage /> },
      { path: 'profile/details', element: <ProfileDetailsPage /> },
      { path: 'dealer/list', element: <DealerListPage /> },
      { path: 'dealer/new', element: <DealerCreatePage /> },
      { path: 'dealer/edit/:id', element: <DealerEditPage /> },
      { path: 'sub_dealer/list', element: <SubDealerListPage /> },
      { path: 'sub_dealer/new', element: <SubDealerCreatePage /> },
      { path: 'sub_dealer/edit/:id', element: <SubDealerEditPage /> },
    ],
  },
  // {
  //   path: 'employee',
  //   children: [
  //     { path: 'employee/list', element: <EmployeeListPage /> },
  //     { path: 'employee/new', element: <EmployeeCreatePage /> },
  //   ],
  // },
];

