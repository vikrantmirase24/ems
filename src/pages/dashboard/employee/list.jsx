import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import EmployeeListView from 'src/sections/employee/view/employee-list-view';
// ----------------------------------------------------------------------

const metadata = { title: `Employee list | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <EmployeeListView />
    </>
  );
}
