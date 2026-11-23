import ProtectedRoute from '@/components/shared/ProtectedRoute';
import ForgotPassword from '@/pages/auth/forget-password';
import SignUpPage from '@/pages/auth/sign-up';
import NotFound from '@/pages/not-found';
import ProfilePage from '@/pages/profile';
import { Suspense, lazy } from 'react';
import { Navigate, Outlet, useRoutes } from 'react-router-dom';
import Otp from '@/pages/auth/otp';
import NewPassword from '@/pages/auth/new-password';
import VerifyEmailPage from '@/pages/auth/verify';
import AdminLayout from '@/components/layout/admin-layout';
import PublicLayout from '@/components/layout/public-layout';
import HomePage from '@/pages/homePage';
import  CoursePage  from '@/pages/coursePage';
import CourseDetailPage from '@/pages/coursePage/courseDetails';
import { ContactPage } from '@/pages/contactPage';
import StudentLayout from '@/components/layout/student-layout';
import { StudentDashboard } from '@/pages/dashboard/rolewise-dashboard/student-dashboard';
import {  EnrollCourseDetails } from '@/pages/enrollCourse';
import { MyCourses } from '@/pages/myCourse';
import CoursesPage from '@/pages/adminCourse';




import AdminCoursesPage from '@/pages/adminCourse';
import CreateCoursePage from '@/pages/adminCourse/createCourse';
import ArchivedCoursesPage from '@/pages/adminCourse/archivedCourse';
import CourseModulesPage from '@/pages/courseModule';
import LessonsPage from '@/pages/courseLesson';
import CreateLessonPage from '@/pages/courseLesson/createLesson';
import EditLessonPage from '@/pages/courseLesson/editLesson';
import CategoryPage from '@/pages/categoryPage';
import EditCoursePage from '@/pages/adminCourse/editCourse';
import StudentPage from '@/pages/userManagement/studentPage';
import OrganizationPage from '@/pages/userManagement/orgnizationPage';
import InstructorPage from '@/pages/userManagement/InstructorPage';
import QuestionBankPage from '@/pages/questionPage';
import PreviewCourseDetails from '@/pages/previewCourseWebsite';
import OrganizationStaffPage from '@/pages/userManagement/orgnizationPage/staffPage';
import { PreviewStudentCourseDetailsPage } from '@/pages/previewCourseStudent';
import PreviewLayout from '@/components/layout/preview-layout';
import MyStaffPage from '@/pages/my-staff';
import OrganizationCoursesPage from '@/pages/organizationCourse';
import AboutPage from '@/pages/aboutPage';
import ReportPage from '@/pages/reportPage';
import OrderPage from '@/pages/orderPage';
import CreateOrderPage from '@/pages/orderPage/createOrder';
import MyOrganizationPage from '@/pages/myOrganization';
import OrganizationAvailableCoursesPage from '@/pages/myOrganization/availableCourses';
import TransactionHistoryPage from '@/pages/transactionHistoryPage';
import { CartPage } from '@/pages/cartPage/publicCartPage';
import StudentCertificatePage from '@/pages/studentCertificates';
import {  StudentCartPage } from '@/pages/cartPage/studentCartPage';
import { StudentCheckoutPage } from '@/pages/checkoutPage/StudentCheckoutPage';
import { CheckoutPage } from '@/pages/checkoutPage/PublicCheckoutPage';
import { PaymentSuccessPage } from '@/pages/paymentActionPage/paymentSuccess';
import CompanyTransactionHistoryPage from '@/pages/userManagement/orgnizationPage/companyTransactionsPage';
import OrganizationActivityLogs from '@/pages/userManagement/orgnizationPage/CourseActivityLogs';
import StudentTransactionHistoryPage from '@/pages/studentTransactionHistoryPage';
import OrganizationStaffEnrollCoursesPage from '@/pages/userManagement/orgnizationPage/staffPage/staffEnrollCourse';
import StaffStudentCoursesPage from '@/pages/organizationCourse/EnrolledStaff';
const SignInPage = lazy(() => import('@/pages/auth/signin'));
const DashboardPage = lazy(() => import('@/pages/dashboard'));

// ----------------------------------------------------------------------

export default function AppRouter() {
  const adminRoutes = [
    {
      path: '/dashboard',
      element: (
        <AdminLayout>
          <ProtectedRoute>
            <Suspense>
              <Outlet />
            </Suspense>
          </ProtectedRoute>
        </AdminLayout>
      ),
      children: [
        {
          element: <DashboardPage />,
          index: true
        },
         {
          path: 'categories',
          element: <CategoryPage />
        },
        {
          path: 'courses',
          element: <AdminCoursesPage />
        },
        {
          path: 'courses/create',
          element: <CreateCoursePage />
        },
        {
          path: 'courses/archived',
          element: <ArchivedCoursesPage />
        },
         {
          path: 'courses/edit/:id',
          element: <EditCoursePage />
        },
         {
          path: 'courses/:cid/course-modules',
          element: <CourseModulesPage />
        },
        {
          path: 'courses/:cid/course-modules/:mid/lessons',
          element: <LessonsPage />
        },
         {
          path: 'courses/:cid/course-modules/:mid/lessons/create',
          element: <CreateLessonPage />
        },
         {
          path: 'courses/:cid/course-modules/:mid/lessons/edit/:id',
          element: <EditLessonPage />
        },
        
         {
          path: 'students',
          element: <StudentPage />
        },
         {
          path: 'organizations',
          element: <OrganizationPage />
        },
         {
          path: 'organizations/:id/staffs',
          element: <OrganizationStaffPage />
        },
         {
          path: 'enroll-courses/:sid',
          element: <StaffStudentCoursesPage />
        },
         
         {
          path: 'instructors',
          element: <InstructorPage />
        },
        {
          path: 'questions',
          element: <QuestionBankPage />
        },
        {
          path: 'my-staff',
          element: <MyStaffPage />
        },
        {
          path: 'company/courses',
          element: <OrganizationCoursesPage />
        },
        {
          path: 'company/courses/activity/:lid',
          element: <OrganizationActivityLogs />
        },
        {
          path: 'company/courses/staff/:lid',
          element: <OrganizationStaffEnrollCoursesPage />
        },
        {
          path: 'report',
          element: <ReportPage />
        },
        {
          path: 'orders',
          element: <OrderPage />
        },
        {
          path: 'orders/create',
          element: <CreateOrderPage />
        },
        {
          path: 'orders/edit/:id',
          element: <CreateOrderPage />
        },
         {
          path: 'transactions/:cid',
          element: <CompanyTransactionHistoryPage />,
          index: true
        },
         {
          path: 'transactions',
          element: <TransactionHistoryPage />,
          index: true
        },
      ]
    }
  ];

    


   const StudentRoutes = [
    {
      path: '/student',
      element: (
        <StudentLayout>
          <ProtectedRoute>
            <Suspense>
              <Outlet />
            </Suspense>
          </ProtectedRoute>
        </StudentLayout>
      ),
      children: [
        {
          element: <StudentDashboard />,
          index: true
        },
        {
          path: 'courses',
          element: <CoursePage />
        },
        {
          path: 'courses/:slug',
          element: <CourseDetailPage />
        },
         {
          path: 'my-courses',
          element: <MyCourses />
        },
         {
          path: 'my-courses/:slug',
          element: <EnrollCourseDetails />
        },
         {
          path: 'contact',
          element: <ContactPage />
        },
         {
          path: 'my-organization',
          element: <MyOrganizationPage />
        },
        {
          path: 'my-organization/:id/available-course',
          element: <OrganizationAvailableCoursesPage />
        },
        {
          path: 'cart',
          element: <StudentCartPage />,
          index: true
        },
        {
          path: 'checkout',
          element: <StudentCheckoutPage />,
          index: true
        },
        // {
        //   path: 'transactions',
        //   element: <TransactionHistoryPage />,
        //   index: true
        // },
        {
          path: 'certificates',
          element: <StudentCertificatePage />,
          index: true
        },
        {
          path: 'transactions',
          element: <StudentTransactionHistoryPage />,
          index: true
        },
        {
          path: 'profile',
          element: <ProfilePage />,
          index: true
        },
      ]
    }
  ];

  const publicRoutes = [
    {
      path: '/',
      element: (
        <PublicLayout>
          <Outlet />
        </PublicLayout>
      ),
      children: [
        {
          element: <HomePage />,
          index: true
        },
        {
          path: '/payment/success',
          element: <PaymentSuccessPage />,
          index: true
        },
        {
          path: '/contact',
          element: <ContactPage />,
          index: true
        },
        {
          path: '/about-us',
          element: <AboutPage />,
          index: true
        },
        {
          path: '/courses',
          element: <CoursePage />,
          index: true
        },
        
         {
          path: '/courses/:slug',
          element: <CourseDetailPage />,
          index: true
        },
        {
          path: '/login',
          element: <SignInPage />,
          index: true
        },
        {
          path: 'cart',
          element: <CartPage />,
          index: true
        },
        {
          path: 'checkout',
          element: <CheckoutPage />,
          index: true
        },
        {
          path: '/signup',
          element: <SignUpPage />,
          index: true
        },
        {
          path: '/forgot-password',
          element: <ForgotPassword />,
          index: true
        },
        {
          path: '/otp',
          element: <Otp />,
          index: true
        },
        {
          path: '/new-password',
          element: <NewPassword />,
          index: true
        },
        {
          path: '/verify-email',
          element: <VerifyEmailPage />,
          index: true
        },
        {
          path: '/404',
          element: <NotFound />
        },

        {
          path: '*',
          element: <Navigate to="/404" replace />
        }
      ]
    }
  ];

  // Standalone full-screen page (no public layout) for unverified users after login
  const standaloneRoutes = [
    {
      path: '/verify-account',
      element: <VerifyEmailPage variant="plain" />
    }
  ];

  const routes = useRoutes([...standaloneRoutes, ...StudentRoutes,...publicRoutes, ...adminRoutes]);

  return routes;
}
