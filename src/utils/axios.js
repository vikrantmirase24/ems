// import axios from 'axios';

// import { CONFIG } from 'src/config-global';

// import { STORAGE_KEY } from 'src/auth/context/constant';

// import { paths } from 'src/routes/paths';

// const axiosInstance = axios.create({ baseURL: CONFIG.serverUrl });

// axiosInstance.interceptors.request.use(async (config) => {
//   const token = sessionStorage.getItem(STORAGE_KEY);
//   // console.log('[Axios Interceptor] Token:', token); 
//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }
//   try {
//     const res = await fetch('https://api.ipify.org?format=json');
//     const data = await res.json();
//     config.headers['X-Forwarded-For'] = data.ip;
//   } catch (e) {
//     config.headers['X-Forwarded-For'] = '127.0.0.1';
//   }
//   config.headers['User-Agent'] = navigator.userAgent;
//   return config;
// }
// );
// axiosInstance.interceptors.response.use(
//   (response) => response,
//   // (error) => Promise.reject((error.response && error.response.data) || 'Something went wrong!')
//   (error) => {
//       const detail = error?.response?.data?.detail?.toLowerCase() || '';
//       if (detail) {
//         sessionStorage.clear();
//         window.location.href = paths.auth.signIn;
//       }
//       return Promise.reject(error);
//     }
// );
// export default axiosInstance;

import axios from 'axios';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/config-global';

const axiosInstance = axios.create({ baseURL: CONFIG.serverUrl });
axiosInstance.interceptors.request.use(async (config) => {
  const token = sessionStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  try {
    const res = await fetch('https://api.ipify.org?format=json');
    const data = await res.json();
    config.headers['X-Forwarded-For'] = data.ip;
  } catch (e) {
    config.headers['X-Forwarded-For'] = '127.0.0.1';
  }
  config.headers['User-Agent'] = navigator.userAgent;
  return config;
});
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const detail = error?.response?.data?.detail?.toLowerCase() || '';
    if (detail) {
      sessionStorage.clear();
      window.location.href = paths.auth.signIn;
    }
    return Promise.reject(error);
  }
);
export default axiosInstance;

// ----------------------------------------------------------------------

export const fetcher = async (args) => {
  try {
    const [url, config] = Array.isArray(args) ? args : [args];
    const res = await axiosInstance.get(url, { ...config });
    return res.data;
  } catch (error) {
    console.error('Failed to fetch:', error);
    throw error;
  }
};

// ----------------------------------------------------------------------

export const endpoints = {
  auth: {
    signIn: '/api/auth_system/login/',
    verify: '/api/auth_system/verify-otp/',
    reSendOtp: '/api/auth_system/resend-otp/',
    logout: '/api/auth_system/logout/',
    getAllPortal: '/api/v1/auth/get-portals',
    twoStep: '/api/v1/auth/two-step',
    forgotPassword: '/api/v1/auth/forgot-password',
    resetPassword: (token) => `api/v1/auth/reset-password/${token}`,
    validToken: (token) => `/api/v1/auth/validate-token/${token}`,
  },

  menu: {
    AddMenu: '/api/ems/menus/',
    GetMenu: '/api/ems/menus/',
    GetParentMenu: '/api/ems/menus/parents/',
    GetMenuById: (id) => `/api/ems/menus/${id}/`,
    UpdateMenu: '/api/ems/menus/:id/',
    DeleteMenu: '/api/ems/menus/:id/',
    searchMenu: `/api/ems/menus/?search`,
    paginationMenu: (page, pageSize) => `/api/ems/menus/?page=${page}&page_size=${pageSize}`,
  },

  designation: {
    AddDesignation: '/api/ems/designations/',
    GetAllDesignation: '/api/ems/designations/',
    GetParentDesignation: '/api/ems/designations/parents/',
    GetDesignationById: (id) => `/api/ems/designations/${id}/`,
    searchDesignation: `/api/ems/designations/?search`,
    paginationDesignation: (page, pageSize) => `/api/ems/designations/?page=${page}&page_size=${pageSize}`,
    UpdateDesignation: '/api/ems/designations/:id/',
    DeleteDesignation: '/api/ems/designations/:id/',
  },
  department: {
    AddDepartment: '/api/ems/departments/',
    GetAllDepartment: '/api/ems/departments/',
    GetDepartmentById: (id) => `/api/ems/departments/${id}/`,
    searchDepartment: `/api/ems/departments/?search`,
    paginationDepartment: (page, pageSize) => `/api/ems/departments/?page=${page}&page_size=${pageSize}`,
    UpdateDepartment: '/api/ems/departments/:id/',
    DeleteDepartment: '/api/ems/departments/:id/',
  },
  portal: {
    GetAllPortal: '/api/ems/portals/',
  },
  role: {
    AddRole: '/api/ems/roles/',
    GetAllRole: '/api/ems/roles/',
    searchRole: `/api/ems/roles/?search`,
    getRoleById: (id) => `/api/ems/roles/${id}/`,
    paginationRole: (page, pageSize) => `/api/ems/roles/?page=${page}&page_size=${pageSize}`,
    UpdateRole: '/api/ems/roles/:id/',
    DeleteRole: '/api/ems/roles/:id/',
  },


  branch: {
    addBranch: '/api/ems/branch/',
    GetAllbranch: '/api/ems/branch/',
    DeleteBranch: '/api/ems/branch/:id/',
    UpdateBranch: (id) => `/api/ems/branch/${id}/`,
    getBranchById: (id) => `/api/ems/branch/${id}/`,
    searchBranch: `/api/ems/branch/?search`,
    paginationBranch: (page, pageSize) => `/api/ems/branch/?page=${page}&page_size=${pageSize}`,
  },

  dealer: {
    addDealer: '/api/ems/dealers/',
    GetAllDealer: '/api/ems/dealers/',
    DeleteDealer: '/api/ems/dealers/:id/',
    UpdateDealer: (id) => `/api/ems/dealers/${id}/`,
    getDealerById: (id) => `/api/ems/dealers/${id}/`,
    searchDealer: `/api/ems/dealers/?search`,
    paginationDealer: (page, pageSize) => `/api/ems/dealers/?page=${page}&page_size=${pageSize}`,
  },

  sub_dealer: {
    addSubDealer: '/api/ems/subdealers/',
    GetAllSubDealer: '/api/ems/subdealers/',
    DeleteSubDealer: '/api/ems/subdealers/:id/',
    UpdateSubDealer: (id) => `/api/ems/subdealers/${id}/`,
    getSubDealerById: (id) => `/api/ems/subdealers/${id}/`,
    searchSubDealer: `/api/ems/subdealers/?search`,
    paginationSubDealer: (page, pageSize) => `/api/ems/subdealers/?page=${page}&page_size=${pageSize}`,
  },

  employee: {
    AddBasicDetails: '/api/ems/emp-basic-profiles/',
    getAllEmployee: '/api/ems/emp-basic-profiles/',
    deleteEmployee: '/api/ems/emp-basic-profiles/:id/',
    searchEmployee: '/api/ems/emp-basic-profiles/?search',
    paginationEmployee: (page, pageSize) => `/api/ems/emp-basic-profiles/page=${page}&page_size=${pageSize}`,
    AddAddressDetails: '/api/ems/emp-address-details/',
    AddBankDetails: '/api/ems/emp-bank-details/',
    AddOfficialInformation: '/api/ems/emp-official-info/',
    AddNomineeDetails: '/api/ems/emp-nominee-details/',
    getbasicDetailsById: (id) => `/api/ems/emp-basic-profiles/${id}/`,
    getAddressDetailsById: (id) => `/api/ems/emp-address-details/${id}/`,
    getBankDetailsById: (id) => `/api/ems/emp-bank-details/${id}/`,
    getOfficialDetailsById: (id) => `/api/ems/emp-official-info/${id}/`,
    getNomineeDetailsById: (id) => `/api/ems/emp-nominee-details/${id}/`,
    updateBasicDetails: '/api/ems/emp-basic-profiles/:id/',
    updateAddressDetails: '/api/ems/emp-address-details/:id/',
    updateBankDetails: '/api/ems/emp-bank-details/:id/',
    updateNomineeDetails: '/api/ems/emp-nominee-details/:id/',
    updateOfficialInformation: '/api/ems/emp-official-info/:id/',
  },
};
