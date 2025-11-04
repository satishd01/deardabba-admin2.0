// @mui material components
import Grid from "@mui/material/Grid";
import MDBox from "components/MDBox";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import ComplexStatisticsCard from "examples/Cards/StatisticsCards/ComplexStatisticsCard";
import { useEffect, useState } from "react";

function Dashboard() {
  const [vendorCounts, setVendorCounts] = useState({
    total: 0,
    approved: 0,
    rejected: 0,
    pending: 0,
  });
  const [loading, setLoading] = useState(true);

  // Fetch vendor counts from API
  useEffect(() => {
    const fetchVendorCounts = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");

        if (!token) {
          console.error("No token found");
          return;
        }

        const response = await fetch(
          "https://deardabba.shellcode.website/api/admin/vendors/counts",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (data.success) {
          setVendorCounts(data.data);
        } else {
          throw new Error(data.message || "Failed to fetch vendor counts");
        }
      } catch (error) {
        console.error("Error fetching vendor counts:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchVendorCounts();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <DashboardNavbar />
        <MDBox py={3} textAlign="center">
          Loading dashboard data...
        </MDBox>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox py={3}>
        <Grid container spacing={3}>
          {/* Total Vendors Card */}
          <Grid item xs={12} md={6} lg={3}>
            <MDBox
              mb={1.5}
              sx={{
                "&:hover": {
                  transform: "translateY(-5px)",
                  transition: "transform 0.3s ease-in-out",
                },
              }}
            >
              <ComplexStatisticsCard
                color="dark"
                icon="store"
                title="Total Vendors"
                count={vendorCounts.total}
                percentage={{
                  color: "success",
                  amount: "100%",
                  label: "All Vendors",
                }}
              />
            </MDBox>
          </Grid>

          {/* Approved Vendors Card */}
          <Grid item xs={12} md={6} lg={3}>
            <MDBox
              mb={1.5}
              sx={{
                "&:hover": {
                  transform: "translateY(-5px)",
                  transition: "transform 0.3s ease-in-out",
                },
              }}
            >
              <ComplexStatisticsCard
                color="success"
                icon="check_circle"
                title="Approved Vendors"
                count={vendorCounts.approved}
                percentage={{
                  color: "success",
                  amount: `${vendorCounts.total > 0 ? Math.round((vendorCounts.approved / vendorCounts.total) * 100) : 0}%`,
                  label: "of total vendors",
                }}
              />
            </MDBox>
          </Grid>

          {/* Pending Vendors Card */}
          <Grid item xs={12} md={6} lg={3}>
            <MDBox
              mb={1.5}
              sx={{
                "&:hover": {
                  transform: "translateY(-5px)",
                  transition: "transform 0.3s ease-in-out",
                },
              }}
            >
              <ComplexStatisticsCard
                color="warning"
                icon="schedule"
                title="Pending Vendors"
                count={vendorCounts.pending}
                percentage={{
                  color: "warning",
                  amount: `${vendorCounts.total > 0 ? Math.round((vendorCounts.pending / vendorCounts.total) * 100) : 0}%`,
                  label: "awaiting approval",
                }}
              />
            </MDBox>
          </Grid>

          {/* Rejected Vendors Card */}
          <Grid item xs={12} md={6} lg={3}>
            <MDBox
              mb={1.5}
              sx={{
                "&:hover": {
                  transform: "translateY(-5px)",
                  transition: "transform 0.3s ease-in-out",
                },
              }}
            >
              <ComplexStatisticsCard
                color="error"
                icon="cancel"
                title="Rejected Vendors"
                count={vendorCounts.rejected}
                percentage={{
                  color: "error",
                  amount: `${vendorCounts.total > 0 ? Math.round((vendorCounts.rejected / vendorCounts.total) * 100) : 0}%`,
                  label: "of total vendors",
                }}
              />
            </MDBox>
          </Grid>
        </Grid>
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default Dashboard;
