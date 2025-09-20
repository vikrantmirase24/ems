import { useMemo, useEffect, useCallback } from 'react';

import { useSetState } from 'src/hooks/use-set-state';
// import Cookies from 'js-cookie';
// import axios, { endpoints } from 'src/utils/axios';
// import { decryptValue } from 'src/utils/crypto';
import { AuthContext } from './auth-context';
import { setSession, isValidToken } from './utils';
import { PORTAL_KEY, STORAGE_KEY, REFRESH_TOKEN_KEY } from './constant';


// ----------------------------------------------------------------------

export function AuthProvider({ children }) {
  const { state, setState } = useSetState({
    user: null,
    loading: true,
  });

  // const checkUserSession = useCallback(async () => {
  //   try {
  //    // const accessToken = sessionStorage.getItem(STORAGE_KEY);
  //    const accessToken = sessionStorage.get(STORAGE_KEY);
  //    const portalId = sessionStorage.get(PORTAL_KEY);
  //     if (accessToken && isValidToken(accessToken)) {
  //       if (portalId === "0" || portalId === null || portalId === undefined)
  //         {
  //           setSession(accessToken,'');
  //         }else{
  //           setSession(accessToken,decryptValue(portalId));
  //         }
  //       const res = await axios.get(endpoints.auth.me);
  //       const { user } = res.data;
  //       setState({ user: { ...user, accessToken }, loading: false });
  //     } else {
  //       setState({ user: null, loading: false });
  //     }
  //   } catch (error) {
  //     console.error(error);
  //     setState({ user: null, loading: false });
  //   }
  // }, [setState]);


  // const checkUserSession = useCallback(async () => {
  //   try {
  //     const accessToken = sessionStorage.getItem(STORAGE_KEY);
  //     const portalId = sessionStorage.getItem(PORTAL_KEY);
  //     const refreshToken = sessionStorage.getItem(REFRESH_TOKEN_KEY);
  //     console.log('Access Token:', accessToken);
  //     console.log('Portal ID:', portalId);
  //     console.log('Refresh Token:', refreshToken);
  //     if (accessToken && isValidToken(accessToken) && refreshToken) {
  //       if (portalId === "0" || portalId === null || portalId === undefined) {
  //         setSession(accessToken, '');
  //       } else {
  //         // setSession(accessToken, decryptValue(portalId));
  //         setSession(accessToken, portalId);
  //       }

  //       // const res = await axios.get(endpoints.auth.me);
  //       // const { user } = res.data;
  //       // setState({ user: { ...user, accessToken }, loading: false });
  //       setState({ user: { ... accessToken }, loading: false });
  //     } else {
  //       setState({ user: null, loading: false });
  //     }
  //   } catch (error) {
  //     console.error(error);
  //     setState({ user: null, loading: false });
  //   }
  // }, [setState]);
const checkUserSession = useCallback(async () => {
  try {
    const accessToken = sessionStorage.getItem(STORAGE_KEY);
    const refreshToken = sessionStorage.getItem(REFRESH_TOKEN_KEY);
    const portalId = sessionStorage.getItem(PORTAL_KEY);
    
    // console.log('Access Token:', accessToken);
    // console.log('Portal ID:', portalId);
    // console.log('Refresh Token:', refreshToken);

    if (accessToken && isValidToken(accessToken) && refreshToken && portalId) {
      await setSession(accessToken, refreshToken, portalId);

      // const userData = JSON.parse(sessionStorage.getItem('USER_DATA'));
      //  console.log('User Data:', userData);
      setState({ user: { ...accessToken }, loading: false });
    } else {
      setState({ user: null, loading: false });
    }
  } catch (error) {
    console.error(error);
    setState({ user: null, loading: false });
  }
}, [setState]);

// const checkUserSession = useCallback(async () => {
//   try {
//     const accessToken = sessionStorage.getItem(STORAGE_KEY);
//     const refreshToken = sessionStorage.getItem(REFRESH_TOKEN_KEY);
//     const portalId = sessionStorage.getItem(PORTAL_KEY);
//     const storedUser = sessionStorage.getItem('USER_DATA'); // ✅ added
//     console.log('storedUser:', storedUser);
//     // console.log('Access Token:', accessToken);
//     // console.log('Portal ID:', portalId);
//     // console.log('Refresh Token:', refreshToken);

//     if (accessToken && isValidToken(accessToken) && refreshToken && portalId) {
//       await setSession(accessToken, refreshToken, portalId);

//       if (storedUser) {
//         // ✅ use stored user object instead of just accessToken
//         setState({ user: JSON.parse(storedUser), loading: false });
//       } else {
//         // ✅ fallback to your existing placeholder logic
//         setState({ user: { ...accessToken }, loading: false });
//       }
//     } else {
//       setState({ user: null, loading: false });
//     }
//   } catch (error) {
//     console.error(error);
//     setState({ user: null, loading: false });
//   }
// }, [setState]);



  useEffect(() => {
    checkUserSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ----------------------------------------------------------------------

  const checkAuthenticated = state.user ? 'authenticated' : 'unauthenticated';

  const status = state.loading ? 'loading' : checkAuthenticated;

  const memoizedValue = useMemo(
    () => ({
      user: state.user
        ? {
          ...state.user,
          role: state.user?.role ?? 'admin',
        }
        : null,
      checkUserSession,
      loading: status === 'loading',
      authenticated: status === 'authenticated',
      unauthenticated: status === 'unauthenticated',
    }),
    [checkUserSession, state.user, status]
  );

  return <AuthContext.Provider value={memoizedValue}>{children}</AuthContext.Provider>;
}
