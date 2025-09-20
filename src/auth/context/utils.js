import Cookies from 'js-cookie';

import { paths } from 'src/routes/paths';

import axios from 'src/utils/axios';
import { encryptValue } from 'src/utils/crypto';

import { PORTAL_KEY, STORAGE_KEY, REFRESH_TOKEN_KEY } from './constant';

// ----------------------------------------------------------------------

export function jwtDecode(token) {
  try {
    if (!token) return null;

    const parts = token.split('.');
    if (parts.length < 2) {
      throw new Error('Invalid token!');
    }

    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = JSON.parse(atob(base64));

    return decoded;
  } catch (error) {
    console.error('Error decoding token:', error);
    throw error;
  }
}

// ----------------------------------------------------------------------

export function isValidToken(accessToken) {
  if (!accessToken) {
    return false;
  }
  
  try {
    const decoded = jwtDecode(accessToken);

    if (!decoded || !('exp' in decoded)) {
      return false;
    }

    const currentTime = Date.now() / 1000;
    return decoded.exp > currentTime;
  } catch (error) {
    console.error('Error during token validation:', error);
    return false;
  }
}

// ----------------------------------------------------------------------

export function tokenExpired(exp) {
  const currentTime = Date.now();
  const timeLeft = exp * 1000 - currentTime;

  setTimeout(() => {
    try {
      alert('Token expired!');
      sessionStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(PORTAL_KEY);
      sessionStorage.removeItem(REFRESH_TOKEN_KEY);
      Cookies.remove(STORAGE_KEY);
      window.location.href = paths.auth.signIn;
    } catch (error) {
      console.error('Error during token expiration:', error);
      throw error;
    }
  }, timeLeft);
}

// ----------------------------------------------------------------------

export async function setSession(accessToken,refreshToken,portalId) {
  try {
    // const accessToken = encryptValue(accessToken); // encrypting token
    // const refreshToken = encryptValue(refreshToken); // encrypting token
    // const portalId = encryptValue(portalId); // encrypting token
    if (accessToken && refreshToken && portalId) {
      sessionStorage.setItem(STORAGE_KEY, accessToken);
      sessionStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
      sessionStorage.setItem(PORTAL_KEY, portalId); 

      axios.defaults.headers.common.Authorization = `Bearer ${accessToken}`;

      const decodedToken = jwtDecode(accessToken); // ~3 days by minimals server

      if (decodedToken && 'exp' in decodedToken) {
        tokenExpired(decodedToken.exp);
      } else {
        throw new Error('Invalid access token!');
      }
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(PORTAL_KEY);
      sessionStorage.removeItem(REFRESH_TOKEN_KEY);
      delete axios.defaults.headers.common.Authorization;
    }
  } catch (error) {
    console.error('Error during set session:', error);
    throw error;
  }
}



// export async function setSession(accessToken, refreshToken, portalId) {
//   try {
//     if (accessToken && refreshToken) {
//       // Store tokens
//       sessionStorage.setItem(STORAGE_KEY, accessToken);
//       // sessionStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
       


//       if (portalId !== undefined) {
//         sessionStorage.setItem(PORTAL_KEY, portalId);
//       }
//       if (refreshToken !== undefined) {
//         sessionStorage.setItem(`${REFRESH_TOKEN_KEY}`, encryptValue(refreshToken));
//       }

//       axios.defaults.headers.common.Authorization = `Bearer ${accessToken}`;

//       const decodedToken = jwtDecode(accessToken);

//       if (decodedToken && 'exp' in decodedToken) {
//         tokenExpired(decodedToken.exp); 
//       } else {
//         throw new Error('Invalid access token!');
//       }

//     } else {
//       sessionStorage.removeItem(STORAGE_KEY);
//       sessionStorage.removeItem(REFRESH_TOKEN_KEY);
//       sessionStorage.removeItem(PORTAL_KEY);
//       delete axios.defaults.headers.common.Authorization;
//     }
//   } catch (error) {
//     console.error('Error during set session:', error);
//     throw error;
//   }
// }

export async function setCookies(accessToken,refreshToken,portalId) {
  try {
    if (accessToken && portalId && refreshToken) {
        Cookies.set(STORAGE_KEY, accessToken, {
          path: '/', 
          domain: 'localhost', 
          sameSite: 'lax', 
          secure: false, 
        });
        Cookies.set(PORTAL_KEY, encryptValue(portalId),{
          path: '/', 
          domain: 'localhost', 
          sameSite: 'lax', 
          secure: false, 
        });
      axios.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
      axios.defaults.headers.common['user-agent'] = navigator.userAgent;
      axios.defaults.headers.common['x-forwarded-for'] = '106.213.87.10';
      const decodedToken = jwtDecode(accessToken);
      if (decodedToken && 'exp' in decodedToken) {
        tokenExpired(decodedToken.exp);
      } else {
        throw new Error('Invalid access token!');
      }
    } else {
     // Cookies.remove(STORAGE_KEY);
      Cookies.remove(PORTAL_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
      delete axios.defaults.headers.common.Authorization;
      window.location.replace(import.meta.env.VITE_PORTAL_SSO_URL);
    }
  } catch (error) {
    console.error('Error during set session:', error);
    throw error;
  }
}



