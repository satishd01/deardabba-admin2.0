// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

function Dashboard() {
  const currentTime = new Date();
  const currentHour = currentTime.getHours();

  let greeting = "Welcome Back";
  if (currentHour < 12) greeting = "Good Morning";
  else if (currentHour < 18) greeting = "Good Afternoon";
  else greeting = "Good Evening";

  const adminName = localStorage.getItem("name") || "Admin";

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox py={3}>
        <Grid container spacing={3} justifyContent="center">
          <Grid item xs={12} md={10} lg={8}>
            <Card
              sx={{
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                color: "white",
                p: 6,
                textAlign: "center",
                borderRadius: 3,
                boxShadow: "0 20px 40px rgba(0,0,0,0.1)",
                position: "relative",
                overflow: "hidden",
                "&::before": {
                  content: '""',
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background:
                    "radial-gradient(circle at top right, rgba(255,255,255,0.2) 0%, transparent 50%)",
                },
              }}
            >
              <MDBox position="relative" zIndex={1}>
                {/* Welcome Icon */}
                <MDBox
                  sx={{
                    width: 120,
                    height: 120,
                    background: "rgba(255,255,255,0.2)",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 30px",
                    backdropFilter: "blur(10px)",
                    border: "2px solid rgba(255,255,255,0.3)",
                  }}
                >
                  <span style={{ fontSize: "48px" }}>👋</span>
                </MDBox>

                {/* Greeting */}
                <MDTypography
                  variant="h2"
                  fontWeight="bold"
                  mb={1}
                  sx={{
                    background: "linear-gradient(45deg, #fff, #f0f0f0)",
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    color: "transparent",
                    textShadow: "0 2px 4px rgba(0,0,0,0.1)",
                  }}
                >
                  {greeting}
                </MDTypography>

                {/* Admin Name */}
                <MDTypography
                  variant="h3"
                  fontWeight="medium"
                  mb={3}
                  sx={{
                    color: "rgba(255,255,255,0.9)",
                    textShadow: "0 2px 4px rgba(0,0,0,0.2)",
                  }}
                >
                  {adminName}!
                </MDTypography>

                {/* Welcome Message */}
                <MDTypography
                  variant="h6"
                  sx={{
                    color: "rgba(255,255,255,0.8)",
                    maxWidth: "600px",
                    margin: "0 auto",
                    lineHeight: 1.6,
                    fontWeight: "normal",
                    textShadow: "0 1px 2px rgba(0,0,0,0.1)",
                  }}
                >
                  Welcome to your admin dashboard. We&apos;re glad to have you back. Manage your
                  system efficiently and effectively with our comprehensive tools.
                </MDTypography>

                {/* Decorative Elements */}
                <MDBox
                  sx={{
                    position: "absolute",
                    top: -50,
                    right: -50,
                    width: 200,
                    height: 200,
                    background:
                      "radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)",
                    borderRadius: "50%",
                  }}
                />
                <MDBox
                  sx={{
                    position: "absolute",
                    bottom: -80,
                    left: -80,
                    width: 250,
                    height: 250,
                    background:
                      "radial-gradient(circle, rgba(255,255,255,0.05) 0%, transparent 70%)",
                    borderRadius: "50%",
                  }}
                />
              </MDBox>
            </Card>
          </Grid>
        </Grid>
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default Dashboard;
