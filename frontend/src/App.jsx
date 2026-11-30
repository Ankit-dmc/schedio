import React, { useEffect, useState, Suspense, lazy } from "react";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import axios from "axios";
import { PageLoader } from "./components/ui/spinner";
import { BACKEND_URL } from "./lib/backend";

const SignUp = lazy(() => import("./components/SignUp"));
const SignIn = lazy(() => import("./components/SignIn"));
const CheckEmail = lazy(() => import("./components/Check-Email"));
const ForgotPassword = lazy(() => import("./components/ForgotPassword"));
const NewUser = lazy(() => import("./components/NewUser"));
const Newpassword = lazy(() => import("./components/Newpassword"));
const CollegeLogin = lazy(() => import("./components/CollegeLogin"));
const NewpasswordEmail = lazy(() => import("./components/newpasswordEmail"));
const StudentLogin = lazy(() => import("./components/StudentLogin"));
const CollegeDetails = lazy(() => import("./components/College-details"));
const Category = lazy(() => import("./components/wru"));
const HRMAIN = lazy(() => import("./components/hrmain"));
const HrSignUp = lazy(() => import("./components/hrsignup"));
const Newhr = lazy(() => import("./components/Newhr"));
const Company = lazy(() => import("./components/choosecompany"));
const CollegeMain = lazy(() => import("./components/CollegeMain"));
const ProjectUploadForm = lazy(() => import("./components/ProjectUploadForm"));
const FileExplorer = lazy(() => import("./components/fileExplorer"));
const FrontPage = lazy(() => import("./components/FrontPage"));
const HomeComponents = lazy(() => import("./components/HomeComponents"));
const TermsAndConditions = lazy(() => import("./components/TermsAndConditions"));
const Instructions = lazy(() => import("./components/Instructions"));
const AboutUs = lazy(() => import("./components/AboutUs"));

axios.defaults.withCredentials = true;

export default function App() {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkSession();
  }, []);
  const checkSession = async (attempt = 0) => {
    try {
      const response = await axios.get(
        `${BACKEND_URL}/en/checkSessionEndpoint`,
      );
      if (response.data) {
        setUserData(response.data);
      } else {
        setUserData(null);
      }
      setLoading(false);
    } catch (error) {
      // Retry transient failures (503 store outage / network) a few times
      // before falling back to signed-out: a single failed boot check must
      // not strand logged-in users on the landing page, and the spinner must
      // stay up until retries settle (no signed-out flash). Clean "no
      // session" responses are 200s and never reach here.
      const retryable =
        !error.response || error.response.status === 503;
      if (retryable && attempt < 3) {
        await new Promise((resolve) =>
          setTimeout(resolve, 1500 * (attempt + 1))
        );
        return checkSession(attempt + 1);
      }
      console.error("Error checking session:", error);
      setUserData(null);
      setLoading(false);
    }
  };
  if (loading) {
    return <PageLoader label="Loading..." />;
  }
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader label="Loading page..." />}>
      <Routes>
        <Route
          path="/hrmain/:projid"
          element={
            userData && userData[1] === 2 && userData[2] === 1 ? (
              <HRMAIN checkSession={checkSession} />
            ) : (
              <Navigate to="/" />
            )
          }
        />
        <Route
          path="/hrmain"
          element={
            userData && userData[1] === 2 && userData[2] === 1 ? (
              <HRMAIN checkSession={checkSession} />
            ) : (
              <Navigate to="/" />
            )
          }
        />
        <Route
          path="/clgmain/:projid"
          element={
            userData && userData[1] === 1 && userData[2] === 1 ? (
              <CollegeMain checkSession={checkSession} />
            ) : (
              <Navigate to="/" />
            )
          }
        />
        <Route
          path="/main/:projid"
          element={
            userData && userData[1] === 0 && userData[2] === 1 ? (
              <HomeComponents checkSession={checkSession} />
            ) : (
              <Navigate to="/" />
            )
          }
        />
        <Route
          path="/clgmain"
          element={
            userData && userData[1] === 1 && userData[2] === 1 ? (
              <CollegeMain checkSession={checkSession} />
            ) : (
              <Navigate to="/" />
            )
          }
        />
        <Route
          path="/main"
          element={
            userData && userData[1] === 0 && userData[2] === 1 ? (
              <HomeComponents checkSession={checkSession} />
            ) : (
              <Navigate to="/" />
            )
          }
        />
        <Route
          path="/signup/:errorMessage"
          element={userData ? <Navigate to="/" /> : <SignUp />}
        />
        <Route
          path="/signup"
          element={userData ? <Navigate to="/" /> : <SignUp />}
        />
        <Route
          path="/wru"
          element={userData ? <Navigate to="/" /> : <Category />}
        />
        <Route
          path="/Check-email/:mailid"
          element={userData ? <Navigate to="/" /> : <CheckEmail />}
        />
        <Route
          path="/college-signup"
          element={userData ? <Navigate to="/" /> : <CollegeLogin />}
        />
        <Route
          path="/college-signup/:errorMessage"
          element={userData ? <Navigate to="/" /> : <CollegeLogin />}
        />
        <Route
          path="/forgot-password/:errorMessage"
          element={<ForgotPassword />}
        />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/set-password/np/:token" element={<Newpassword />} />
        <Route
          path="/set-password/nu/:token"
          element={
            userData ? (
              <Navigate to="/" />
            ) : (
              <NewUser setUserData={setUserData} />
            )
          }
        />
        <Route
          path="/set-password/ne/:token"
          element={
            userData ? (
              <Navigate to="/" />
            ) : (
              <NewpasswordEmail setUserData={setUserData} />
            )
          }
        />
        <Route
          path="/set-password/nh/:token"
          element={
            userData ? <Navigate to="/" /> : <Newhr setUserData={setUserData} />
          }
        />
        <Route
          path="/SignIn"
          element={
            userData ? (
              <Navigate to="/" />
            ) : (
              <SignIn setUserData={setUserData} />
            )
          }
        />
        <Route
          path="/hrsignup/:errorMessage"
          element={userData ? <Navigate to="/" /> : <HrSignUp />}
        />
        <Route
          path="/hrsignup"
          element={userData ? <Navigate to="/" /> : <HrSignUp />}
        />
        <Route
          path="/ProjectUploadForm"
          element={
            userData && userData[1] === 1 && userData[2] === 1 ? (
              <ProjectUploadForm />
            ) : (
              <Navigate to="/" />
            )
          }
        />
        <Route
          path="/showFiles/:data"
          element={
            userData && userData[2] === 1 ? (
              <FileExplorer />
            ) : (
              <Navigate to="/" />
            )
          }
        />
        <Route path="/t&c" element={<TermsAndConditions />} />
        <Route path="/Ins" element={<Instructions />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/*" element={<Navigate to="/" />} />
        <Route
          path="/"
          element={
            userData ? (
              userData[1] === 0 ? (
                userData[2] === 0 ? (
                  userData[3] ? (
                    <CollegeDetails setUserData={setUserData} />
                  ) : (
                    <StudentLogin setUserData={setUserData} />
                  )
                ) : (
                  <Navigate to="/main" />
                )
              ) : userData[1] === 1 ? (
                <Navigate to="/clgmain" />
              ) : userData[2] === 0 ? (
                <Company setUserData={setUserData} />
              ) : (
                <Navigate to="/hrmain" />
              )
            ) : (
              <FrontPage />
            )
          }
        />
      </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
