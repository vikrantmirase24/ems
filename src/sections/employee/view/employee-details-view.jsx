import { useParams, useNavigate } from 'react-router-dom';
import { useRef, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Fade from '@mui/material/Fade';
import Table from '@mui/material/Table';
import Alert from '@mui/material/Alert';
import TableRow from '@mui/material/TableRow';
import Grid from '@mui/material/Unstable_Grid2';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';

import axiosInstance, { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

export function EmployeeDetailsView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [basicInfo, setBasicInfo] = useState(null);
  const [addressDetails, setAddressDetails] = useState(null);
  const [bankDetails, setBankDetails] = useState(null);
  const [officialInfo, setOfficialInfo] = useState(null);
  const [nomineeDetails, setNomineeDetails] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const isFetching = useRef(false);
  const BASE_URL = import.meta.env.VITE_SERVER_URL;

  const getAbsoluteUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `${BASE_URL}${url}`;
  };

  const fetchBasicInfo = useCallback(async () => {
    if (isFetching.current) return;
    isFetching.current = true;
    setLoading(true);
    setErrorMsg('');
    try {
      const response = await axiosInstance.get(endpoints.employee.getbasicDetailsById(id));
      console.log('🔵 Fetched Basic Info:', response.data);
      if (response.status === 200 && response.data.data) {
        const { data } = response.data;
        setBasicInfo({
          name: data.name || '',
          employee_code: data.employee_code || '',
          email: data.email || '',
          mobile_number: data.mobile_number || '',
          dob: data.dob || '',
          gender: data.gender || '',
        });
        setAddressDetails(data.address_details?.[0] || null);
        setBankDetails(data.bank_details?.[0] || null);
        setNomineeDetails(data.nominee_details?.[0] || null);
        setOfficialInfo({
          reporting_to: data.official_info?.reporting_to?.toString() || '',
          reporting_to_name: data.official_info?.reporting_to_name || '',
          department_id: data.official_info?.user_info.department_id?.toString() || '',
          department_name: data.official_info?.user_info.department_name || '',
          designation_id: data.official_info?.user_info.designation_id?.toString() || '',
          designation_name: data.official_info?.user_info.designation_name || '',
          role_id: data.official_info?.user_info.role_id?.toString() || '',
          role_name: data.official_info?.user_info.role_name || '',
          branch_id: data.official_info?.user_info.branch_id?.toString() || '',
          branch_name: data.official_info?.user_info.branch_name || '',
          branches: data.official_info?.multibranch_id?.map((branchId) => ({
            id: branchId.toString(),
            branch_name: '',
          })) || [],
          level: data.official_info?.level || 1,
          employment_status: data.official_info?.employment_status?.toString() || '1',
          two_factor: data.official_info?.two_step?.toString() || '1',
          profile_photo_url: data.official_info?.profile_photo || '',
          signature_url: data.official_info?.signature || '',
        });
      } else {
        throw new Error('Data not found in response');
      }
    } catch (error) {
      console.error('🚨 Failed to fetch Employee Details:', error.response?.data || error);
      const errorMessage = error.response?.data?.errors
        ? Object.entries(error.response.data.errors)
            .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
            .join('; ')
        : error.response?.data?.error || error.response?.data?.message || 'Failed to load employee details';
      setErrorMsg(errorMessage);
    } finally {
      isFetching.current = false;
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!id) {
      setErrorMsg('Invalid employee ID');
      navigate(paths.dashboard.employee.list);
      return undefined;
    }
    fetchBasicInfo();
    return undefined;
  }, [fetchBasicInfo, id, navigate]);

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Employee Details"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Employee', href: paths.dashboard.employee.list },
          { name: 'Employee Details' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />
      <Grid container spacing={3}>
        <Grid xs={12} md={12} lg={12}>
          <Card
            sx={{
              p: 4,
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            }}
          >
            {loading ? (
              <Box className="flex justify-center items-center py-12">
                <CircularProgress sx={{ color: '#3b82f6' }} />
                <Typography className="ml-4 text-gray-600 font-medium">Loading Employee Details...</Typography>
              </Box>
            ) : (
              <Fade in={!loading} timeout={800}>
                <Box className="flex flex-col gap-8">
                  {/* Profile Header */}
                  <Box className="flex flex-col md:flex-row justify-between items-start bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl p-6 mb-6 shadow-lg w-full">
                    <Box className="flex flex-col mb-4 md:mb-0">
                      <Typography variant="h4" className="font-bold">
                        Employee Name : {basicInfo?.name || 'Employee Name'}
                      </Typography>
                      <Typography variant="h5" className="opacity-80">
                        Employee Code : {basicInfo?.employee_code || 'N/A'}
                      </Typography>
                    </Box>
                    <Box className="flex flex-col items-center gap-4 ml-auto overflow-hidden">
                      {officialInfo?.profile_photo_url ? (
                        <img
                          src={getAbsoluteUrl(officialInfo.profile_photo_url)}
                          alt="Profile"
                          className="rounded-md object-cover border-4 border-white shadow-md"
                          style={{ width: '145px', height: '160px', maxWidth: '145px', maxHeight: '160px' , float: 'right'}}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = '/fallback-avatar.png';
                          }}
                        />
                      ) : (
                        <div
                          className="rounded-md bg-gray-300 flex items-center justify-center text-white text-xl font-bold border-4 border-white shadow-md"
                          style={{ width: '64px', height: '64px', maxWidth: '64px', maxHeight: '64px' , float: 'right'}}
                        >
                          {basicInfo?.name?.charAt(0) || '?'}
                        </div>
                      )}
                      {officialInfo?.signature_url ? (
                        <img
                          src={getAbsoluteUrl(officialInfo.signature_url)}
                          alt="Signature"
                          className="rounded-md object-contain border border-gray-200 shadow-sm"
                          style={{ width: '64px', height: '64px', maxWidth: '64px', maxHeight: '64px',float: 'right' }}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = '/fallback-signature.png';
                          }}
                        />
                      ) : (
                        <div
                          className="rounded-md bg-gray-200 flex items-center justify-center text-gray-500 text-xs font-medium border border-gray-200 shadow-sm"
                          style={{ width: '64px', height: '64px', maxWidth: '64px', maxHeight: '64px' }}
                        >
                          No Signature
                        </div>
                      )}
                    </Box>
                  </Box>

                  {/* Error Message */}
                  {errorMsg && (
                    <Alert severity="error" onClose={() => setErrorMsg('')} sx={{ mb: 3 }}>
                      {errorMsg}
                    </Alert>
                  )}

                  {/* Basic Info Section */}
                  <Box>
                    <Typography variant="h5" className="font-semibold text-blue-700 mb-4">
                      Basic Information
                    </Typography>
                    {basicInfo ? (
                      <TableContainer sx={{ borderRadius: '12px', overflow: 'hidden' }}>
                        <Table sx={{ backgroundColor: '#fff', border: '1px solid #e5e7eb' }}>
                          <TableBody>
                            <TableRow className="hover:bg-blue-50 transition-colors">
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">Email</TableCell>
                              <TableCell className="border-r border-gray-200 py-3">{basicInfo.email || '-'}</TableCell>
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">Mobile Number</TableCell>
                              <TableCell className="py-3">{basicInfo.mobile_number || '-'}</TableCell>
                            </TableRow>
                            <TableRow className="hover:bg-blue-50 transition-colors">
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">Date of Birth</TableCell>
                              <TableCell className="border-r border-gray-200 py-3">{basicInfo.dob || '-'}</TableCell>
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">Gender</TableCell>
                              <TableCell className="py-3">{basicInfo.gender || '-'}</TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                      </TableContainer>
                    ) : (
                      <Typography className="text-gray-500 italic">No Basic Info available</Typography>
                    )}
                  </Box>

                  {/* Address Details Section */}
                  <Box>
                    <Typography variant="h5" className="font-semibold text-blue-700 mb-4">
                      Address Details
                    </Typography>
                    {addressDetails ? (
                      <TableContainer sx={{ borderRadius: '12px', overflow: 'hidden' }}>
                        <Table sx={{ backgroundColor: '#fff', border: '1px solid #e5e7eb' }}>
                          <TableBody>
                            <TableRow className="hover:bg-blue-50 transition-colors">
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">State</TableCell>
                              <TableCell className="border-r border-gray-200 py-3">{addressDetails.state || '-'}</TableCell>
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">District</TableCell>
                              <TableCell className="py-3">{addressDetails.district || '-'}</TableCell>
                            </TableRow>
                            <TableRow className="hover:bg-blue-50 transition-colors">
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">City</TableCell>
                              <TableCell className="border-r border-gray-200 py-3">{addressDetails.city || '-'}</TableCell>
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">Pincode</TableCell>
                              <TableCell className="py-3">{addressDetails.pincode || '-'}</TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                      </TableContainer>
                    ) : (
                      <Typography className="text-gray-500 italic">No Address Details available</Typography>
                    )}
                  </Box>

                  {/* Bank Details Section */}
                  <Box>
                    <Typography variant="h5" className="font-semibold text-blue-700 mb-4">
                      Bank Details
                    </Typography>
                    {bankDetails ? (
                      <TableContainer sx={{ borderRadius: '12px', overflow: 'hidden' }}>
                        <Table sx={{ backgroundColor: '#fff', border: '1px solid #e5e7eb' }}>
                          <TableBody>
                            <TableRow className="hover:bg-blue-50 transition-colors">
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">Bank Name</TableCell>
                              <TableCell className="border-r border-gray-200 py-3">{bankDetails.bank_name || '-'}</TableCell>
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">Branch Name</TableCell>
                              <TableCell className="py-3">{bankDetails.branch_name || '-'}</TableCell>
                            </TableRow>
                            <TableRow className="hover:bg-blue-50 transition-colors">
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">Account Number</TableCell>
                              <TableCell className="border-r border-gray-200 py-3">{bankDetails.account_number || '-'}</TableCell>
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">IFSC Code</TableCell>
                              <TableCell className="py-3">{bankDetails.ifsc_code || '-'}</TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                      </TableContainer>
                    ) : (
                      <Typography className="text-gray-500 italic">No Bank Details available</Typography>
                    )}
                  </Box>

                  {/* Official Info Section */}
                  <Box>
                    <Typography variant="h5" className="font-semibold text-blue-700 mb-4">
                      Official Information
                    </Typography>
                    {officialInfo ? (
                      <TableContainer sx={{ borderRadius: '12px', overflow: 'hidden' }}>
                        <Table sx={{ backgroundColor: '#fff', border: '1px solid #e5e7eb' }}>
                          <TableBody>
                            <TableRow className="hover:bg-blue-50 transition-colors">
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">Department</TableCell>
                              <TableCell className="border-r border-gray-200 py-3">{officialInfo.department_name || officialInfo.department_id || '-'}</TableCell>
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">Designation</TableCell>
                              <TableCell className="py-3">{officialInfo.designation_name || officialInfo.designation_id || '-'}</TableCell>
                            </TableRow>
                            <TableRow className="hover:bg-blue-50 transition-colors">
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">Role</TableCell>
                              <TableCell className="border-r border-gray-200 py-3">{officialInfo.role_name || officialInfo.role_id || '-'}</TableCell>
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">Source Branch</TableCell>
                              <TableCell className="py-3">{officialInfo.branch_name || officialInfo.branch_id || '-'}</TableCell>
                            </TableRow>
                            <TableRow className="hover:bg-blue-50 transition-colors">
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">Reporting To</TableCell>
                              <TableCell className="border-r border-gray-200 py-3">{officialInfo.reporting_to_name || officialInfo.reporting_to || '-'}</TableCell>
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">Level</TableCell>
                              <TableCell className="py-3">{officialInfo.level || '-'}</TableCell>
                            </TableRow>
                            <TableRow className="hover:bg-blue-50 transition-colors">
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">Employment Status</TableCell>
                              <TableCell className="border-r border-gray-200 py-3">{officialInfo.employment_status === '1' ? 'Active' : 'Inactive'}</TableCell>
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">Two Factor Authentication</TableCell>
                              <TableCell className="py-3">{officialInfo.two_factor === '1' ? 'Yes' : 'No'}</TableCell>
                            </TableRow>
                            <TableRow className="hover:bg-blue-50 transition-colors">
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">Branches</TableCell>
                              <TableCell className="py-3" colSpan={3}>
                                {officialInfo.branches?.length > 0
                                  ? officialInfo.branches.map((b) => b.branch_name || b.id).join(', ')
                                  : '-'}
                              </TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                      </TableContainer>
                    ) : (
                      <Typography className="text-gray-500 italic">No Official Info available</Typography>
                    )}
                  </Box>

                  {/* Nominee Details Section */}
                  <Box>
                    <Typography variant="h5" className="font-semibold text-blue-700 mb-4">
                      Nominee Details
                    </Typography>
                    {nomineeDetails ? (
                      <TableContainer sx={{ borderRadius: '12px', overflow: 'hidden' }}>
                        <Table sx={{ backgroundColor: '#fff', border: '1px solid #e5e7eb' }}>
                          <TableBody>
                            <TableRow className="hover:bg-blue-50 transition-colors">
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">Nominee Name</TableCell>
                              <TableCell className="border-r border-gray-200 py-3">{nomineeDetails.nominee_name || '-'}</TableCell>
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">Relation</TableCell>
                              <TableCell className="py-3">{nomineeDetails.nominee_relation || '-'}</TableCell>
                            </TableRow>
                            <TableRow className="hover:bg-blue-50 transition-colors">
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">Mobile Number</TableCell>
                              <TableCell className="border-r border-gray-200 py-3">{nomineeDetails.nominee_mobile || '-'}</TableCell>
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">Email</TableCell>
                              <TableCell className="py-3">{nomineeDetails.nominee_email || '-'}</TableCell>
                            </TableRow>
                            <TableRow className="hover:bg-blue-50 transition-colors">
                              <TableCell className="font-medium text-gray-700 border-r border-gray-200 py-3">Address</TableCell>
                              <TableCell colSpan={3} className="py-3">{nomineeDetails.nominee_address || '-'}</TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                      </TableContainer>
                    ) : (
                      <Typography className="text-gray-500 italic">No Nominee Details available</Typography>
                    )}
                  </Box>
                </Box>
              </Fade>
            )}
          </Card>
        </Grid>
      </Grid>
    </DashboardContent>
  );
}