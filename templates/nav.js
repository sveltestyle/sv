// Navigation model — plain data, consumed by the layout components.
//
// Shape: { brand?, active?, sections: [{ label?, items }] }
// Item:  { id, label, icon?, href?, badge?, children? }
//
// `id` is matched against `menu.active`. Using the route path as the id lets
// you drive the whole menu from the URL. Items may nest one level via
// `children`, which renders an expanding sub-nav (sidebars) or a flyout
// (top bars).

export const brand = { icon: 'bakery_dining', label: 'My App', href: '/' };

export const sections = [
	{
		label: 'Main',
		items: [
			{ id: '/', label: 'Dashboard', icon: 'dashboard', href: '/' },
			{ id: '/items', label: 'Items', icon: 'inventory_2', href: '/items', badge: 3 }
		]
	},
	{
		label: 'Settings',
		items: [{ id: '/settings', label: 'Settings', icon: 'settings', href: '/settings' }]
	}
];
