import React, { useState, useEffect } from 'react';
import { Icon } from './Icon';

interface SettingsCardProps {
  title: string;
  children: React.ReactNode;
  icon: string;
}

const SettingsCard: React.FC<SettingsCardProps> = ({ title, children, icon }) => (
  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
    <div className="p-6 border-b border-gray-200 dark:border-gray-700">
      <h3 className="flex items-center text-xl font-semibold text-gray-800 dark:text-white">
        <Icon name={icon} className="mr-3 text-blue-500" />
        {title}
      </h3>
    </div>
    <div className="p-6 space-y-4">
      {children}
    </div>
  </div>
);

interface ToggleSwitchProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ checked, onChange }) => (
    <button
        type="button"
        className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-800 ${
            checked ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-600'
        }`}
        onClick={() => onChange(!checked)}
    >
        <span
            className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform duration-300 ${
                checked ? 'translate-x-6' : 'translate-x-1'
            }`}
        />
    </button>
);


interface NotificationPrefs {
    newTicketEmail: boolean;
    statusUpdateEmail: boolean;
    inApp: boolean;
}

interface SettingsPageProps {
    theme: string;
    onToggleTheme: () => void;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ theme, onToggleTheme }) => {
    const [notifications, setNotifications] = useState<NotificationPrefs>({
        newTicketEmail: true,
        statusUpdateEmail: true,
        inApp: false,
    });

    const handleNotificationChange = (key: keyof NotificationPrefs) => {
        setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const setLightTheme = () => {
        if (theme !== 'light') {
            onToggleTheme();
        }
    };

    const setDarkTheme = () => {
        if (theme !== 'dark') {
            onToggleTheme();
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <SettingsCard title="Tema Aplikasi" icon="fas fa-palette">
                <div className="space-y-4">
                    <div>
                        <h4 className="font-medium text-gray-800 dark:text-gray-200 mb-3">Pilih Tema</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                onClick={setLightTheme}
                                className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                                    theme === 'light'
                                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                        : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                                }`}
                            >
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-white border border-gray-300 rounded-full flex items-center justify-center">
                                        <Icon name="fas fa-sun" className="text-yellow-500 text-sm" />
                                    </div>
                                    <div className="text-left">
                                        <p className="font-medium text-gray-800 dark:text-gray-200">Terang (White)</p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">Tema dengan latar belakang putih</p>
                                    </div>
                                </div>
                                {theme === 'light' && (
                                    <div className="mt-2 flex justify-center">
                                        <Icon name="fas fa-check-circle" className="text-blue-500" />
                                    </div>
                                )}
                            </button>
                            
                            <button
                                onClick={setDarkTheme}
                                className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                                    theme === 'dark'
                                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                        : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                                }`}
                            >
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-gray-800 border border-gray-600 rounded-full flex items-center justify-center">
                                        <Icon name="fas fa-moon" className="text-blue-400 text-sm" />
                                    </div>
                                    <div className="text-left">
                                        <p className="font-medium text-gray-800 dark:text-gray-200">Gelap (Dark)</p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">Tema dengan latar belakang gelap</p>
                                    </div>
                                </div>
                                {theme === 'dark' && (
                                    <div className="mt-2 flex justify-center">
                                        <Icon name="fas fa-check-circle" className="text-blue-500" />
                                    </div>
                                )}
                            </button>
                        </div>
                    </div>
                    
                    <hr className="border-gray-200 dark:border-gray-700"/>
                    
                    <div className="flex items-center justify-between">
                        <div>
                            <h4 className="font-medium text-gray-800 dark:text-gray-200">Toggle Tema Cepat</h4>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Beralih antara tema terang dan gelap</p>
                        </div>
                        <button
                            onClick={onToggleTheme}
                            className="w-10 h-10 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors duration-200"
                        >
                            <Icon name={theme === 'light' ? 'fas fa-moon' : 'fas fa-sun'} className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </SettingsCard>
            
            <SettingsCard title="Notifikasi" icon="fas fa-bell">
                <div className="flex items-center justify-between">
                     <div>
                        <h4 className="font-medium text-gray-800 dark:text-gray-200">Email untuk tiket baru</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Dapatkan email saat tiket baru dibuat.</p>
                    </div>
                    <ToggleSwitch checked={notifications.newTicketEmail} onChange={() => handleNotificationChange('newTicketEmail')} />
                </div>
                 <hr className="border-gray-200 dark:border-gray-700"/>
                <div className="flex items-center justify-between">
                     <div>
                        <h4 className="font-medium text-gray-800 dark:text-gray-200">Email untuk update status</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Dapatkan email saat status tiket berubah.</p>
                    </div>
                    <ToggleSwitch checked={notifications.statusUpdateEmail} onChange={() => handleNotificationChange('statusUpdateEmail')} />
                </div>
                 <hr className="border-gray-200 dark:border-gray-700"/>
                 <div className="flex items-center justify-between">
                     <div>
                        <h4 className="font-medium text-gray-800 dark:text-gray-200">Notifikasi di aplikasi</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Tampilkan notifikasi langsung di dashboard.</p>
                    </div>
                    <ToggleSwitch checked={notifications.inApp} onChange={() => handleNotificationChange('inApp')} />
                </div>
            </SettingsCard>
            
            <SettingsCard title="Akun" icon="fas fa-user-circle">
                 <div className="flex items-center justify-between">
                     <div className="flex items-center">
                        <img className="h-12 w-12 rounded-full object-cover" src="https://picsum.photos/100" alt="User" />
                        <div className="ml-4">
                           <p className="font-semibold text-gray-800 dark:text-white">Admin</p>
                           <p className="text-sm text-gray-500 dark:text-gray-400">admin@supportnet.com</p>
                        </div>
                     </div>
                     <button className="px-4 py-2 bg-red-600 text-white rounded-lg shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors">
                        Keluar
                    </button>
                 </div>
            </SettingsCard>

        </div>
    );
};

export default SettingsPage;