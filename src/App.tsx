import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ComparePage } from './pages/ComparePage';
import { GroupPage } from './pages/GroupPage';
import { HomePage } from './pages/HomePage';
import { ImpactDetailPage } from './pages/ImpactDetailPage';
import { ImpactsPage } from './pages/ImpactsPage';
import { ListsPage } from './pages/ListsPage';
import { AboutPage, ContactPage, PrivacyPage, TermsPage } from './pages/StaticPages';

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/impacts/" element={<ImpactsPage />} />
        <Route path="/impacts" element={<ImpactsPage />} />
        <Route path="/impacts/:id/" element={<ImpactDetailPage />} />
        <Route path="/impacts/:id" element={<ImpactDetailPage />} />
        <Route path="/compare/" element={<ComparePage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/lists/" element={<ListsPage />} />
        <Route path="/lists" element={<ListsPage />} />
        <Route path="/lists/:id/" element={<ListsPage />} />
        <Route path="/lists/:id" element={<ListsPage />} />
        <Route path="/regions/:id/" element={<GroupPage kind="region" />} />
        <Route path="/regions/:id" element={<GroupPage kind="region" />} />
        <Route path="/types/:id/" element={<GroupPage kind="type" />} />
        <Route path="/types/:id" element={<GroupPage kind="type" />} />
        <Route path="/eras/:id/" element={<GroupPage kind="era" />} />
        <Route path="/eras/:id" element={<GroupPage kind="era" />} />
        <Route path="/structures/:id/" element={<GroupPage kind="structure" />} />
        <Route path="/structures/:id" element={<GroupPage kind="structure" />} />
        <Route path="/countries/:id/" element={<GroupPage kind="country" />} />
        <Route path="/countries/:id" element={<GroupPage kind="country" />} />
        <Route path="/about/" element={<AboutPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact/" element={<ContactPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy/" element={<PrivacyPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms/" element={<TermsPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Layout>
  );
}
