
import { paths } from 'src/routes/paths';

import { encryptValue } from 'src/utils/crypto';
import axiosInstance, { endpoints } from 'src/utils/axios';

import { setSession } from './utils';

// import axiosInstance from 'src/utils/axios';
// import { Navigate } from 'react-router';
// import { Navigate } from 'react-router-dom';
// import { paths } from 'src/routes/paths';
/** **************************************
 * getAll Portals
 *************************************** */
export const getAllPortals = async (portalUserFetch) => {
  try {
    const result = await axiosInstance.post(endpoints.auth.getAllPortal, {
      username: portalUserFetch,
    });
    if (!result) {
      throw new Error("user portal not assign");
    }
    return result.data;
  } catch (error) {
    console.error('Error fetching portals:', error);
    throw error;
  }
};
/** **************************************
 * Sign in
 *************************************** */
export const signInWithPassword = async ({ username, password, portal_id }) => {
  try {
    const response = await fetch('https://api.ipify.org?format=json');
    // const ipData = await response.json();
    // const agentBrowser = navigator.userAgent;
    const params = {
      username,
      password,
      portal_id,
    };
    const res = await axiosInstance.post(endpoints.auth.signIn, params);
    // console.log('Response from sign in:', res);
    const { accessToken, refreshToken, two_step, user, request_id } = res.data;
    // console.log('user object:', res.data);
 if (two_step === true) {
      const searchParams = new URLSearchParams({
        user: encryptValue(user),
        portal: encryptValue(portal_id),
        request_id: encryptValue(request_id),
      });
      window.location.href = `${paths.auth.verify}?${searchParams.toString()}`;
      return null;
    }
    await setSession(accessToken, refreshToken, portal_id);
    return { accessToken, refreshToken, user };

  
    // return res.data;
  } catch (error) {
    console.error('Error during sign in:', error);
    throw error;
  }
};


// export const signInWithPassword = async ({ username, password, portal_id }) => {
//   try {
//     const params = {
//       username,
//       password,
//       portal_id,
//       agent_browser: navigator.userAgent,
//       ip_address: '106.213.87.10',
//     };
//     const res = await axiosInstance.post(endpoints.auth.signIn, params);
//     console.log('Response from sign in:', res);
//     const { accessToken, refreshToken, two_step } = res.data;

//     // Decode the accessToken to extract user information
//     let user = null;
//     if (accessToken) {
//       user = jwtDecode(accessToken); // Decode JWT to get user data
//     }

//     console.log('user object:', user);

//     if (two_step === true) {
//       const searchParams = new URLSearchParams({
//         user: encryptValue(user),
//         portal: encryptValue(portal_id),
//       });
//       const href = `${paths.auth.verify}?${searchParams}`;
//       window.location.href = href;
//       return null;
//     }

//     if (accessToken && refreshToken && two_step === false) {
//       setSession(accessToken, refreshToken, portal_id);
//       sessionStorage.setItem('USER_DATA', JSON.stringify(user)); // Store decoded user data
//       return { success: true, user }; // Return user data for use in JwtSignInView
//     }

//     return { accessToken, refreshToken, portal_id, user };
//   } catch (error) {
//     console.error('Error during sign in:', error);
//     throw error;
//   }
// };
/** **************************************
 * 2FA
 *************************************** */
export const confirmOtpSignUp = async ({ userId, portalId, otpCode ,requestId }) => {
  try {
    const response = await fetch('https://api.ipify.org?format=json');
    const ipData = await response.json();
    const agentBrowser = navigator.userAgent;
    const params = { user_id: userId, portal_id: portalId, otp_code: otpCode, request_id: requestId };
    // console.log('Params for confirmOtpSignUp:', params);

    // console.log('Params for confirmOtpSignUp:', params);
    const result = await axiosInstance.post(endpoints.auth.verify, params);
    // console.log('Response from confirmOtpSignUp:', result);
    if (!result) {
      throw new Error("Otp invalid");
    }
    const { accessToken, refreshToken, user } = result.data;
    // if (accessToken && two_step === true) {
    //   setSession(accessToken,refreshToken, portalId,user);
    // }
    if (accessToken) {
      setSession(accessToken, refreshToken,portalId, user); // Adjust params if needed
    }

  } catch (error) {
    console.error('Error during sign in:', error);
    throw error;
  }
};
/** **************************************
 * reSend otp
 *************************************** */
export const resendSignUpCode = async ({ userId }) => {
  try {
    const params = { user_id: userId };
    // console.log(params);
    const result = await axiosInstance.post(endpoints.auth.reSendOtp, params);
    if (!result) {
      throw new Error("Otp invalid");
    }
  } catch (error) {
    console.error('Error during otp send:', error);
    throw error;
  }
};
/** **************************************
 * Sign out
 *************************************** */
// export const signOut = async () => {
//   try {
//     await setSession(null);
//     // await setCookies(null, null);
//   } catch (error) {
//     console.error('Error during sign out:', error);
//     throw error;
//   }
// };

export const signOut = async () => {
  try {
    const refresh = sessionStorage.getItem('refreshToken');
    // console.log('Refresh token11:', refresh);
    const ipRes = await fetch('https://api.ipify.org?format=json');
    const ipData = await ipRes.json();
    const ip_address = ipData.ip;
    const agentBrowser = navigator.userAgent;
    
    // console.log('Refresh token:', refresh);
    const logout = await axiosInstance.post(
      endpoints.auth.logout,
      { refresh },
    );
    // console.log('Logout response:', logout);
    sessionStorage.clear();
    // sessionStorage.removeItem('jwt_access_token');
    // sessionStorage.removeItem('refreshToken');
  } catch (error) {
    console.error('Error during sign out:', error);
    throw error;
  }
};
/** **************************************
 * forgot Password
 *************************************** */
export const forgotPassword = async ({ userName }) => {
  const { data, error } = await axiosInstance.post(endpoints.auth.forgotPassword, { username: userName });
  // console.log(data)
  if (error) {
    console.error('sss:', error);
    throw error;
  }
  return { data, error };
};
/** **************************************
 * reset Password
 *************************************** */
export const resetPassword = async ({ resetToken, newPassword }) => {
  // console.log('Sending data:', { resetToken, newPassword });
  try {
    const response = await axiosInstance.post(endpoints.auth.resetPassword(resetToken), {
      resetToken,
      newPassword,
    });
    // console.log('Response:', response);
    return response.data;
  } catch (error) {
    console.error('Error resetting password:', error);
    throw error;
  }
};
/** **************************************
 * reset Password valid Token
 *************************************** */
export const validToken = async (token) => {
  try {
    const { data } = await axiosInstance.get(endpoints.auth.validToken(token));
    return data;
  } catch (error) {
    console.error('Error validating token:', error.response?.data || error.message);
    throw error;
  }
};
