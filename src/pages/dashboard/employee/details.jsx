import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

// import { RoleDetailsView } from 'src/sections/role/view';
import { EmployeeDetailsView } from 'src/sections/employee/view/employee-details-view';
// ----------------------------------------------------------------------

const metadata = { title: `Employee Details | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <EmployeeDetailsView />
    </>
  );
}
