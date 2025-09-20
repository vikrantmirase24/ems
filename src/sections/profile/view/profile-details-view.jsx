import { useNavigate } from 'react-router-dom';
import React, { useState, useEffect } from 'react';

import { styled } from '@mui/material/styles';
import {
  Box,
  Card,
  Grid,
  Stack,
  Alert,
  Table,
  Avatar,
  Button,
  TableRow,
  TableBody,
  TableCell,
  Typography,
  CircularProgress,
} from '@mui/material';

import { paths } from 'src/routes/paths';

import axiosInstance, { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

const ProfileCard = styled(Card)(({ theme }) => ({
  padding: theme.spacing(4),
  borderRadius: theme.spacing(2),
  boxShadow: theme.shadows[5],
  background: theme.palette.background.paper, // normal background
}));

const AvatarWrapper = styled(Box)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'center',
  marginBottom: theme.spacing(3),
}));

const StyledAvatar = styled(Avatar)(({ theme }) => ({
  width: 140,
  height: 140,
  border: `4px solid ${theme.palette.primary.main}`,
  boxShadow: theme.shadows[4],
  backgroundColor: theme.palette.grey[200],
}));

export function ProfileDetailsView() {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [profileData, setProfileData] = useState(null);
  const navigate = useNavigate();

  function parseJwt(token) {
    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch (e) {
      console.error('Invalid token', e);
      return null;
    }
  }

  useEffect(() => {
    const fetchProfileDetails = async () => {
      const token = sessionStorage.getItem('jwt_access_token');
      if (!token) {
        setErrorMsg('No access token found');
        return;
      }

      const decoded = parseJwt(token);
      const userId = decoded?.user_id || decoded?.id;
      if (!userId) {
        setErrorMsg('No user ID found in token');
        return;
      }

      setLoading(true);
      setErrorMsg('');

      try {
        const response = await axiosInstance.get(
          endpoints.employee.getbasicDetailsById(userId)
        );
        // console.log('API response:', response.data);
        if (!response.data?.data) throw new Error('No data returned from API');

        setProfileData(response.data.data);
      } catch (error) {
        console.error('Error fetching profile:', error);
        setErrorMsg(error.response?.data?.message || error.message || 'Failed to fetch profile details');
      } finally {
        setLoading(false);
      }
    };

    fetchProfileDetails();
  }, []);
  const baseURL = import.meta.env.VITE_SERVER_URL;
  const getAddress = (data) => {
    if (!data?.address_details?.length) return '';
    const addr = data.address_details[0];
    return `${addr.city || ''}, ${addr.district || ''}, ${addr.state || ''}, ${addr.pin_code || ''}`;
  };

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="User Profile"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: profileData?.name || 'Profile Details' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <ProfileCard>
            {loading && (
              <Box display="flex" justifyContent="center" my={4}>
                <CircularProgress size={48} />
              </Box>
            )}

            {errorMsg && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {errorMsg}
              </Alert>
            )}

            {!loading && profileData && (
              <>
                <AvatarWrapper>
                  <StyledAvatar
                    src={
                      profileData.official_info?.profile_photo
                        ? `${baseURL}${profileData.official_info.profile_photo}`
                        : '/default-avatar.png'
                    }
                    alt={profileData.name || 'User'}
                  />
                </AvatarWrapper>

                <Typography variant="h4" align="center" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold' }}>
                  {profileData.name || 'User Name'}
                </Typography>

                {/* Table View */}
                <Table sx={{ mt: 3 }}>
                  <TableBody>
                    <TableRow>
                      <TableCell><b>Email</b></TableCell>
                      <TableCell>{profileData.email}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell><b>Mobile</b></TableCell>
                      <TableCell>{profileData.mobile_number}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell><b>Employee Code</b></TableCell>
                      <TableCell>{profileData.employee_code}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell><b>Address</b></TableCell>
                      <TableCell>{getAddress(profileData)}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell><b>Employment Status</b></TableCell>
                      <TableCell>
                        {(() => {
                          const status = profileData.official_info?.employment_status;
                          switch (status) {
                            case 1: return 'Active';
                            case 0: return 'Deactive';
                            case 2: return 'Terminate';
                            default: return 'Unknown';
                          }
                        })()}
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell><b>Reporting To</b></TableCell>
                      <TableCell>{profileData.official_info?.reporting_to_name}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell><b>Department Name</b></TableCell>
                      <TableCell>{profileData.official_info.user_info?.department_name}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell><b>Designation Name</b></TableCell>
                      <TableCell>{profileData.official_info.user_info?.designation_name}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell><b>Role Name</b></TableCell>
                      <TableCell>{profileData.official_info.user_info?.role_name || "NA"}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>

                <Stack direction="row" justifyContent="flex-end" sx={{ mt: 4 }} spacing={2}>
                  <Button variant="outlined" color="primary" onClick={() => navigate(paths.dashboard.root)}>
                    Back to Dashboard
                  </Button>
                </Stack>
              </>
            )}
          </ProfileCard>
        </Grid>
      </Grid>
    </DashboardContent>
  );
}
