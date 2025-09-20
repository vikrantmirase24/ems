import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import { useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Alert from '@mui/material/Alert';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import LoadingButton from '@mui/lab/LoadingButton';
import InputAdornment from '@mui/material/InputAdornment';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { useBoolean } from 'src/hooks/use-boolean';

import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';

import { useAuthContext } from '../hooks';
import { signInWithPassword } from '../context';
import { FormHead } from '../components/form-head';

// ----------------------------------------------------------------------
const isEmailOrMobile = (value) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const mobileRegex = /^[0-9]{10}$/;
  return emailRegex.test(value) || mobileRegex.test(value);
};
// ----------------------------------------------------------------------
export const SignInSchema = zod.object({
  username: zod.string().min(1, { message: 'Email is required!' }).refine(isEmailOrMobile, {
    message: 'Username must be a valid email address or a 10-digit mobile number!',
  }),
  password: zod
    .string()
    .min(1, { message: 'Password is required!' })
    .min(6, { message: 'Password must be at least 6 characters!' })
    .max(16, { message: 'Password must be at most 16 characters!' }),
  portal_id: zod.string().optional(),
});
export function JwtSignInView() {
  const router = useRouter();
  const [portalType, setPortalType] = useState('0');
  const [portals, setPortals] = useState([]);
  const { checkUserSession } = useAuthContext();
  const [errorMsg, setErrorMsg] = useState('');
  const [captchaNumbers, setCaptchaNumbers] = useState({ num1: 0, num2: 0 });
  const [captchaInput, setCaptchaInput] = useState('');
  const [username, setUsername] = useState('');
  const password = useBoolean();
  const [user, setUser] = useState(null);
  const methods = useForm({
    resolver: zodResolver(SignInSchema),
    defaultValues: {
      username: 'admin@gmail.com',
      password: 'Admin@123',
      portal_id: import.meta.env.VITE_PORTAL_EMS_ID,
    },
  });
  const {
    handleSubmit,
    formState: { isSubmitting },
  } = methods;
  useEffect(() => {
    generateCaptcha();
  }, []);
  const generateCaptcha = () => {
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    setCaptchaNumbers({ num1, num2 });
    setCaptchaInput('');
    setErrorMsg('');
  };
  const validateCaptcha = () => {
    const correctAnswer = captchaNumbers.num1 + captchaNumbers.num2;
    return parseInt(captchaInput, 10) === correctAnswer;
  };
const onSubmit = handleSubmit(async (data) => {
    if (!captchaInput) {
      setErrorMsg('CAPTCHA is required.');
      return;
    }
    if (!validateCaptcha()) {
      setErrorMsg('Incorrect CAPTCHA. Please try again.');
      return;
    }
    try {
      await signInWithPassword({
        username: data.username,
        password: data.password,
        portal_id: import.meta.env.VITE_PORTAL_EMS_ID
      });
      const userData = await checkUserSession?.();
    } catch (error) {
      const status = error?.status_code;
      switch (status) {
        case 400:
          setErrorMsg('Enter a 10-digit mobile number or a valid email address.');
          break;
        case 401:
          setErrorMsg('Incorrect username or password.');
          break;
        case 403:
          setErrorMsg('Forbidden Error.');
          break;
        case 404:
          setErrorMsg('User not found.');
          break;
        case 500:
          setErrorMsg('Internal Server Error, please try again later.');
          break;
        default:
          setErrorMsg('Internal Server Error, please try again later.');
      }
    }
  });
  // const onSubmit = handleSubmit(async (data) => {
  //   if (!captchaInput) {
  //     setErrorMsg('CAPTCHA is required.');
  //     return;
  //   }

  //   if (!validateCaptcha()) {
  //     setErrorMsg('Incorrect CAPTCHA. Please try again.');
  //     return;
  //   }

  //   try {
  //     const loginResponse = await signInWithPassword({
  //       username: data.username,
  //       password: data.password,
  //       portal_id: import.meta.env.VITE_PORTAL_EMS_ID,
  //     });
  //     const userData = await checkUserSession?.();
  //     console.log('kkk:',userData);
  //     router.refresh();

  //   } catch (error) {
  //     console.error(error);
  //     setErrorMsg(typeof error === 'string' ? error : error.message);
  //   }
  // });
  const renderForm = (
    <Box gap={3} display="flex" flexDirection="column">
      <Field.Text
        name="username"
        label="Username"
        placeholder="enter your email id / mobile number"
        InputLabelProps={{ shrink: true }}
      />
      <Box gap={1.5} display="flex" flexDirection="column">
        <Link
          component={RouterLink}
          href={paths.auth.forgot_password}
          variant="body2"
          color="inherit"
          sx={{ alignSelf: 'flex-end' }}
        >
          Forgot password?
        </Link>
        <Field.Text
          name="password"
          label="Password"
          placeholder="enter your password"
          type={password.value ? 'text' : 'password'}
          InputLabelProps={{ shrink: true }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={password.onToggle} edge="end">
                  <Iconify icon={password.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
      </Box>
      <Box gap={1.5} display="flex" flexDirection="column">
        <Box
          display="flex"
          alignItems="center"
          gap={1}
          sx={{
            padding: 1,
            backgroundColor: '#F0F4FF',
            borderRadius: 1,
            border: '1px solid #D0D7FF',
          }}
        >
          <span>
            Solve :{' '}
            <b>
              {captchaNumbers.num1} + {captchaNumbers.num2}
            </b>{' '}
            =
          </span>
          <TextField
            value={captchaInput}
            onChange={(e) => setCaptchaInput(e.target.value || '')}
            type="number"
            placeholder="Enter result"
            size="small"
            sx={{ width: 120 }}
          />
          <IconButton onClick={generateCaptcha} title="Refresh CAPTCHA">
            <Iconify icon="material-symbols:refresh" />
          </IconButton>
        </Box>
      </Box>
      <LoadingButton
        fullWidth
        color="inherit"
        size="large"
        type="submit"
        variant="contained"
        loading={isSubmitting}
        loadingIndicator="Sign in..."
      >
        Sign in
      </LoadingButton>
    </Box>
  );
  return (
    <>
    <Box 
        component="img"
        src="/logo/logo-full.png"
        sx={{ borderRadius: '8px', width: 270, alignSelf: 'center', marginBottom: 6 }}
      />
      <FormHead title="Sign in to your account" sx={{ textAlign: { xs: 'center', md: 'left' } }} />
      {!!errorMsg && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {errorMsg}
        </Alert>
      )}
      <Form methods={methods} onSubmit={onSubmit}>
        {renderForm}
      </Form>
    </>
  );
}