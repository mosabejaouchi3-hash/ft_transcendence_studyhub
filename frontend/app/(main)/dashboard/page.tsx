import { API } from '@/lib/getAPI';
import { DashboardDto, ErrorCode } from '@/lib/types';
import { isRedirectError } from 'next/dist/client/components/redirect-error';
import { redirect } from 'next/navigation';
import Dashboard from './GetWeeksData';
import ErrorPage from '@/components/error-page';
import { Activities } from '@/components/Activities';
import { RecentFiles } from '@/components/RecentFiles';
import RegisterToast from '@/components/register-toast';

export default async function getWeeks() {
  let res;
  try {
    res = await API<DashboardDto>("dashboard", "GET");
  }
  catch (error) {
    if (isRedirectError(error)) throw error;
    return <ErrorPage />
  }
  if (!res.ok) {
    if (res.error.code === ErrorCode.NOT_FOUND) redirect("/logout");
    else return <ErrorPage />;
  }
  return (
    <>
      <RegisterToast />
      <Dashboard dashboard={res.data} />
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-4 sm:gap-6 sm:p-6 lg:p-8">
        <Activities path="activity-logs" />
        <RecentFiles />
      </div>
    </>
  );
}