import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/config-global';

import { SvgColor } from 'src/components/svg-color';

// ----------------------------------------------------------------------

const icon = (name) => <SvgColor src={`${CONFIG.assetsDir}/assets/icons/navbar/${name}.svg`} />;

const ICONS = {
  user: icon('ic-user'),
  calendar: icon('ic-calendar'),
  menuItem: icon('ic-menu-item'),
  dashboard: icon('ic-dashboard'),
};

// ----------------------------------------------------------------------
// console.log('paths');
// console.log('new', paths.dashboard.designation);
export const navData = [
  /**
   * Overview
   */
  {
    subheader: 'Dashboard',
    items: [
      { title: 'Dashboard', path: paths.dashboard.root, icon: ICONS.dashboard },
    ],
  },
  /**
   * Management
   */
  {
    subheader: 'Management',
    items: [
      {
        title: 'System Setup',
        path: paths.dashboard.root,
        icon: ICONS.user,
        children: [
          { title: 'Menu', path: paths.dashboard.menu },
          { title: 'Role', path: paths.dashboard.role },
          { title: 'Branch', path: paths.dashboard.branch },
          { title: 'Department', path: paths.dashboard.department },
          { title: 'Designation', path: paths.dashboard.designation },
          // { title: 'Designation Add', path: paths.dashboard.designation_new},
        ],

      },
      {
        title: 'Employee Management',
        path: paths.dashboard.root,
        icon: ICONS.user,
        children: [
          { title: 'Employee', path: paths.dashboard.employee },
        ],
      },
      {
        title: 'Dealer Management',
        path: paths.dashboard.root,
        icon: ICONS.user,
        children: [
          { title: 'Dealer', path: paths.dashboard.dealer },
          { title: 'Sub Dealer', path: paths.dashboard.sub_dealer },
        ],

      },
    ],
  },
];
