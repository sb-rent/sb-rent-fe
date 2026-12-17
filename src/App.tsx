import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { LanguageProvider } from '@/i18n/LanguageProvider'
import { HomePage } from '@/pages/HomePage'
import { PropertiesPage } from '@/pages/PropertiesPage'
import { PropertyPage } from '@/pages/PropertyPage'
import { AdminHomePage } from '@/pages/admin/AdminHomePage'
import { AdminPropertiesPage } from '@/pages/admin/AdminPropertiesPage'
import { AdminPropertyTypesPage } from '@/pages/admin/AdminPropertyTypesPage'
import { CreatePropertyPage } from '@/pages/admin/CreatePropertyPage'
import { CreatePropertyTypePage } from '@/pages/admin/CreatePropertyTypePage'
import { EditPropertyPage } from '@/pages/admin/EditPropertyPage'
import { EditPropertyTypePage } from '@/pages/admin/EditPropertyTypePage'
import './App.css'

function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/apartments" element={<PropertiesPage />} />
            <Route path="/apartments/:id" element={<PropertyPage />} />
            <Route path="/admin" element={<AdminHomePage />} />
            <Route path="/admin/properties" element={<AdminPropertiesPage />} />
            <Route path="/admin/properties/new" element={<CreatePropertyPage />} />
            <Route path="/admin/properties/:id/edit" element={<EditPropertyPage />} />
            <Route path="/admin/property-types" element={<AdminPropertyTypesPage />} />
            <Route path="/admin/property-types/new" element={<CreatePropertyTypePage />} />
            <Route path="/admin/property-types/:id/edit" element={<EditPropertyTypePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  )
}

export default App
