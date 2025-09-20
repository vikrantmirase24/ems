// ----------------------------------------------------------------------

const ROOTS = {
  AUTH: '/auth',
  DASHBOARD: '/dashboard',
};

// ----------------------------------------------------------------------

export const paths = {
  page403: '/error/403',
  page404: '/error/404',
  page500: '/error/500',

  page603: '/error/603',
  page604: '/error/604',
  page600: '/error/600',
  // AUTH
  auth: {
    signIn: `${ROOTS.AUTH}/sign-in`,
    verify: `${ROOTS.AUTH}/verify`,
    forgot_password: `${ROOTS.AUTH}/forgot-password`,
    reset_password: `${ROOTS.AUTH}/reset-password`,
  },
  // DASHBOARD
  dashboard: {
    root: ROOTS.DASHBOARD,
    menu: `${ROOTS.DASHBOARD}/menu/list`,
    menu_new: `${ROOTS.DASHBOARD}/menu/new`,
    menu_edit: (id) => `${ROOTS.DASHBOARD}/menu/edit/${id}`,
    role: `${ROOTS.DASHBOARD}/role/list`,
    role_new: `${ROOTS.DASHBOARD}/role/new`,
    role_edit: (id) => `${ROOTS.DASHBOARD}/role/edit/${id}`,
    role_details: (id) => `${ROOTS.DASHBOARD}/role/details/${id}`,
    branch: `${ROOTS.DASHBOARD}/branch/list`,
    branch_new: `${ROOTS.DASHBOARD}/branch/new`,
    branch_edit: (id) => `${ROOTS.DASHBOARD}/branch/edit/${id}`, 
    department: `${ROOTS.DASHBOARD}/department/list`,
    department_new: `${ROOTS.DASHBOARD}/department/new`,
    department_edit: (id) => `${ROOTS.DASHBOARD}/department/edit/${id}`, 
    designation: `${ROOTS.DASHBOARD}/designation/list`,
    designation_new: `${ROOTS.DASHBOARD}/designation/new`,
    designation_edit: (id) => `${ROOTS.DASHBOARD}/designation/edit/${id}`,
    employee_new: `${ROOTS.DASHBOARD}/employee/new`,
    employee: `${ROOTS.DASHBOARD}/employee/list`,
    employee_edit: (id) => `${ROOTS.DASHBOARD}/employee/edit/${id}`,
    employee_details: (id) => `${ROOTS.DASHBOARD}/employee/details/${id}`, 
    // profile: (id) `${ROOTS.DASHBOARD}/profile/details/${id}`,
    profile: `${ROOTS.DASHBOARD}/profile/details`,
    dealer: `${ROOTS.DASHBOARD}/dealer/list`,
    dealer_new: `${ROOTS.DASHBOARD}/dealer/new`,
    dealer_edit: (id) => `${ROOTS.DASHBOARD}/dealer/edit/${id}`,
    sub_dealer: `${ROOTS.DASHBOARD}/sub_dealer/list`,
    sub_dealer_new: `${ROOTS.DASHBOARD}/sub_dealer/new`,
    sub_dealer_edit: (id) => `${ROOTS.DASHBOARD}/sub_dealer/edit/${id}`,
   
  },
  
  
};
