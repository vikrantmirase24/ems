import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { ProfileDetailsView } from 'src/sections/profile/view';
// ----------------------------------------------------------------------

const metadata = { title: `Create a new profile | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <ProfileDetailsView />
    </>
  );
}
