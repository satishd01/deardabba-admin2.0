import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "@mui/material/styles";
import PropTypes from "prop-types";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import DataTable from "examples/Tables/DataTable";
import * as XLSX from "xlsx";
import GetAppIcon from "@mui/icons-material/GetApp";
import {
  MenuItem,
  TablePagination,
  ToggleButton,
  ToggleButtonGroup,
  IconButton,
  Tooltip,
  Chip,
  Box,
  Avatar,
  Typography,
  Divider,
} from "@mui/material";
import {
  Visibility,
  CheckCircle,
  Cancel,
  Schedule,
  LocationOn,
  Phone,
  Email,
  Business,
} from "@mui/icons-material";

const BASE_URL = process.env.REACT_APP_API_BASE_URL || "https://deardabba.shellcode.website";
const ITEMS_PER_PAGE_OPTIONS = [5, 10, 25, 50, 100];

// WorkingHoursDisplay Component with PropTypes
const WorkingHoursDisplay = ({ workingDays }) => {
  const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

  return (
    <Box>
      {days.map((day) => {
        const dayData = workingDays?.find((wd) => wd.day === day);
        return (
          <Box key={day} display="flex" justifyContent="space-between" mb={1}>
            <Typography variant="body2" fontWeight="medium" style={{ textTransform: "capitalize" }}>
              {day}:
            </Typography>
            <Typography variant="body2">
              {dayData?.is_working ? `${dayData.opening_time} - ${dayData.closing_time}` : "Closed"}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
};

WorkingHoursDisplay.propTypes = {
  workingDays: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number,
      vendor_id: PropTypes.number,
      day: PropTypes.string,
      is_working: PropTypes.number,
      opening_time: PropTypes.string,
      closing_time: PropTypes.string,
      is_custom_hours: PropTypes.number,
    })
  ),
};

WorkingHoursDisplay.defaultProps = {
  workingDays: [],
};

function Vendors() {
  const navigate = useNavigate();
  const theme = useTheme();
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);
  const [openStatusDialog, setOpenStatusDialog] = useState(false);
  const [currentVendor, setCurrentVendor] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [statusAction, setStatusAction] = useState("");
  const [vendorStatusFilter, setVendorStatusFilter] = useState("all");

  // Pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(ITEMS_PER_PAGE_OPTIONS[0]);

  const filteredVendors = useMemo(() => {
    const searchTermLower = searchTerm.toLowerCase();
    return vendors.filter((vendor) => {
      const matchesSearch =
        (vendor.restaurant_name &&
          vendor.restaurant_name.toLowerCase().includes(searchTermLower)) ||
        (vendor.owner_full_name &&
          vendor.owner_full_name.toLowerCase().includes(searchTermLower)) ||
        (vendor.mobile_number && vendor.mobile_number.includes(searchTerm)) ||
        (vendor.business_email && vendor.business_email.toLowerCase().includes(searchTermLower));

      const matchesStatus =
        vendorStatusFilter === "all" ||
        (vendorStatusFilter === "approved" && vendor.isAdminVerified === 1) ||
        (vendorStatusFilter === "pending" && vendor.isAdminVerified === 0) ||
        (vendorStatusFilter === "rejected" && vendor.isAdminVerified === 2);

      return matchesSearch && matchesStatus;
    });
  }, [vendors, searchTerm, vendorStatusFilter]);

  const paginatedVendors = useMemo(() => {
    return filteredVendors.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [filteredVendors, page, rowsPerPage]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const fetchVendors = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        showSnackbar("No token found, please login again", "error");
        navigate("/authentication/sign-in");
        return;
      }

      const response = await fetch(`${BASE_URL}/api/admin/vendors`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch vendors");
      }

      const data = await response.json();
      if (data.success) {
        setVendors(data.data || []);
      } else {
        throw new Error(data.message || "Failed to fetch vendors");
      }
    } catch (error) {
      console.error("Error fetching vendor data:", error);
      showSnackbar("Error fetching vendors", "error");
    } finally {
      setLoading(false);
    }
  };

  const updateVendorStatus = async (vendorId, action) => {
    try {
      const token = localStorage.getItem("token");
      const endpoint = `${BASE_URL}/api/admin/vendors/${vendorId}/${action}`;

      const response = await fetch(endpoint, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to ${action} vendor`);
      }

      const data = await response.json();
      if (data.success) {
        // Update local state - set isAdminVerified based on action
        const newStatus = action === "approve" ? 1 : 2;
        setVendors((prevVendors) =>
          prevVendors.map((vendor) =>
            vendor.id === vendorId ? { ...vendor, isAdminVerified: newStatus } : vendor
          )
        );
        showSnackbar(`Vendor ${action}d successfully`);
      } else {
        throw new Error(data.message || `Failed to ${action} vendor`);
      }
    } catch (error) {
      console.error(`Error ${statusAction}ing vendor:`, error);
      showSnackbar(error.message || `Error ${statusAction}ing vendor`, "error");
    }
  };

  const handleViewDetails = (vendor) => {
    setCurrentVendor(vendor);
    setOpenDetailsDialog(true);
  };

  const handleStatusChange = (vendor, action) => {
    setCurrentVendor(vendor);
    setStatusAction(action);
    setOpenStatusDialog(true);
  };

  const confirmStatusChange = () => {
    updateVendorStatus(currentVendor.id, statusAction);
    setOpenStatusDialog(false);
  };

  const exportToExcel = (type) => {
    let exportVendors = vendors;

    if (type === "approved") {
      exportVendors = vendors.filter((vendor) => vendor.isAdminVerified === 1);
    } else if (type === "pending") {
      exportVendors = vendors.filter((vendor) => vendor.isAdminVerified === 0);
    } else if (type === "rejected") {
      exportVendors = vendors.filter((vendor) => vendor.isAdminVerified === 2);
    }

    const excelData = exportVendors.map((vendor) => ({
      "Restaurant Name": vendor.restaurant_name || "N/A",
      "Owner Name": vendor.owner_full_name || "N/A",
      "Mobile Number": vendor.mobile_number || "N/A",
      "Business Email": vendor.business_email || "N/A",
      "Shop Number": vendor.shop_num || "N/A",
      "Building Complex": vendor.building_complex_name || "N/A",
      Pincode: vendor.pincode || "N/A",
      Landmark: vendor.landmark || "N/A",
      GSTIN: vendor.gstin || "N/A",
      "PAN Number": vendor.pan_number || "N/A",
      Status: getStatusText(vendor.isAdminVerified),
      Verified: vendor.isVerified === 1 ? "Yes" : "No",
      "Onboarding Completed": vendor.onboarding_completed === 1 ? "Yes" : "No",
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Vendors");
    XLSX.writeFile(workbook, `vendors_${type}_export.xlsx`);

    showSnackbar(`Vendors data (${type}) exported successfully`);
  };

  const getStatusText = (status) => {
    switch (status) {
      case 0:
        return "Pending";
      case 1:
        return "Approved";
      case 2:
        return "Rejected";
      default:
        return "Unknown";
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 0:
        return "warning";
      case 1:
        return "success";
      case 2:
        return "error";
      default:
        return "default";
    }
  };

  const getFullImageUrl = (imagePath) => {
    if (!imagePath) return null;
    return `${BASE_URL}/${imagePath.replace(/\\/g, "/")}`;
  };

  // Table Cell Components with PropTypes
  const RestaurantCell = ({ value, row }) => (
    <Box display="flex" alignItems="center">
      {row.original.front_pic_url && (
        <Avatar
          src={getFullImageUrl(row.original.front_pic_url)}
          sx={{ width: 40, height: 40, mr: 2 }}
        >
          <Business />
        </Avatar>
      )}
      <Box>
        <Typography variant="subtitle2" fontWeight="medium">
          {value || "N/A"}
        </Typography>
        <Typography variant="caption" color="textSecondary">
          {row.original.owner_full_name || "N/A"}
        </Typography>
      </Box>
    </Box>
  );

  RestaurantCell.propTypes = {
    value: PropTypes.string,
    row: PropTypes.shape({
      original: PropTypes.shape({
        front_pic_url: PropTypes.string,
        owner_full_name: PropTypes.string,
      }),
    }),
  };

  RestaurantCell.defaultProps = {
    value: "",
    row: { original: {} },
  };

  const ContactCell = ({ row }) => (
    <Box>
      <Typography variant="body2">{row.original.mobile_number || "N/A"}</Typography>
      <Typography variant="caption" color="textSecondary">
        {row.original.business_email || "N/A"}
      </Typography>
    </Box>
  );

  ContactCell.propTypes = {
    row: PropTypes.shape({
      original: PropTypes.shape({
        mobile_number: PropTypes.string,
        business_email: PropTypes.string,
      }),
    }),
  };

  ContactCell.defaultProps = {
    row: { original: {} },
  };

  const LocationCell = ({ row }) => (
    <Box>
      <Typography variant="body2">
        {row.original.shop_num ? `Shop ${row.original.shop_num}` : "N/A"}
      </Typography>
      <Typography variant="caption" color="textSecondary">
        {row.original.building_complex_name || "N/A"}
      </Typography>
    </Box>
  );

  LocationCell.propTypes = {
    row: PropTypes.shape({
      original: PropTypes.shape({
        shop_num: PropTypes.string,
        building_complex_name: PropTypes.string,
      }),
    }),
  };

  LocationCell.defaultProps = {
    row: { original: {} },
  };

  const GSTINCell = ({ row }) => (
    <Box>
      <Typography variant="body2">{row.original.gstin || "N/A"}</Typography>
      <Typography variant="caption" color="textSecondary">
        {row.original.pan_number || "N/A"}
      </Typography>
    </Box>
  );

  GSTINCell.propTypes = {
    row: PropTypes.shape({
      original: PropTypes.shape({
        gstin: PropTypes.string,
        pan_number: PropTypes.string,
      }),
    }),
  };

  GSTINCell.defaultProps = {
    row: { original: {} },
  };

  const AdminStatusCell = ({ row }) => (
    <Chip
      label={getStatusText(row.original.isAdminVerified)}
      color={getStatusColor(row.original.isAdminVerified)}
      size="small"
    />
  );

  AdminStatusCell.propTypes = {
    row: PropTypes.shape({
      original: PropTypes.shape({
        isAdminVerified: PropTypes.number,
      }),
    }),
  };

  AdminStatusCell.defaultProps = {
    row: { original: {} },
  };

  const VerifiedCell = ({ row }) => (
    <Chip
      label={row.original.isVerified === 1 ? "Yes" : "No"}
      color={row.original.isVerified === 1 ? "success" : "default"}
      size="small"
    />
  );

  VerifiedCell.propTypes = {
    row: PropTypes.shape({
      original: PropTypes.shape({
        isVerified: PropTypes.number,
      }),
    }),
  };

  VerifiedCell.defaultProps = {
    row: { original: {} },
  };

  const ActionsCell = ({ row }) => (
    <Box display="flex" gap={1} flexWrap="wrap">
      <Tooltip title="View Details">
        <IconButton size="small" color="info" onClick={() => handleViewDetails(row.original)}>
          <Visibility />
        </IconButton>
      </Tooltip>
      {row.original.isAdminVerified === 0 && (
        <>
          <Tooltip title="Approve">
            <IconButton
              size="small"
              color="success"
              onClick={() => handleStatusChange(row.original, "approve")}
            >
              <CheckCircle />
            </IconButton>
          </Tooltip>
          <Tooltip title="Reject">
            <IconButton
              size="small"
              color="error"
              onClick={() => handleStatusChange(row.original, "reject")}
            >
              <Cancel />
            </IconButton>
          </Tooltip>
        </>
      )}
    </Box>
  );

  ActionsCell.propTypes = {
    row: PropTypes.shape({
      original: PropTypes.shape({
        id: PropTypes.number,
        isAdminVerified: PropTypes.number,
      }),
    }),
  };

  ActionsCell.defaultProps = {
    row: { original: {} },
  };

  const columns = [
    {
      Header: "Restaurant",
      accessor: "restaurant_name",
      Cell: RestaurantCell,
    },
    {
      Header: "Contact",
      accessor: "contact",
      Cell: ContactCell,
    },
    {
      Header: "Location",
      accessor: "location",
      Cell: LocationCell,
    },
    {
      Header: "GSTIN/PAN",
      accessor: "gstin_pan",
      Cell: GSTINCell,
    },
    {
      Header: "Admin Status",
      accessor: "admin_status",
      Cell: AdminStatusCell,
    },
    {
      Header: "Verified",
      accessor: "verified",
      Cell: VerifiedCell,
    },
    {
      Header: "Actions",
      accessor: "actions",
      Cell: ActionsCell,
    },
  ];

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Grid container spacing={6}>
          <Grid item xs={12}>
            <Card>
              <MDBox
                mx={2}
                mt={-3}
                py={3}
                px={2}
                variant="gradient"
                bgColor="white"
                borderRadius="lg"
                coloredShadow="info"
              >
                <MDBox
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  flexWrap="wrap"
                >
                  <MDTypography variant="h6" color="black">
                    Vendors Management
                  </MDTypography>
                  <MDBox display="flex" gap={2} flexWrap="wrap">
                    <TextField
                      label="Search Vendors"
                      type="text"
                      fullWidth
                      value={searchTerm}
                      onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setPage(0);
                      }}
                      sx={{
                        mr: 2,
                        width: { xs: "100%", sm: 200 },
                        [theme.breakpoints.down("sm")]: {
                          marginBottom: 2,
                        },
                      }}
                    />
                    <ToggleButtonGroup
                      value={vendorStatusFilter}
                      exclusive
                      onChange={(e, newFilter) => {
                        if (newFilter !== null) {
                          setVendorStatusFilter(newFilter);
                          setPage(0);
                        }
                      }}
                      sx={{ mr: 1 }}
                    >
                      <ToggleButton value="all">All</ToggleButton>
                      <ToggleButton value="pending">Pending</ToggleButton>
                      <ToggleButton value="approved">Approved</ToggleButton>
                      <ToggleButton value="rejected">Rejected</ToggleButton>
                    </ToggleButtonGroup>
                    <MDBox display="flex" gap={1}>
                      <Tooltip title="Export All Vendors">
                        <IconButton onClick={() => exportToExcel("all")} color="success">
                          <GetAppIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Export Pending Vendors">
                        <IconButton onClick={() => exportToExcel("pending")} color="warning">
                          <GetAppIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Export Approved Vendors">
                        <IconButton onClick={() => exportToExcel("approved")} color="success">
                          <GetAppIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Export Rejected Vendors">
                        <IconButton onClick={() => exportToExcel("rejected")} color="error">
                          <GetAppIcon />
                        </IconButton>
                      </Tooltip>
                    </MDBox>
                  </MDBox>
                </MDBox>
              </MDBox>
              <MDBox pt={3}>
                <DataTable
                  table={{ columns, rows: paginatedVendors }}
                  isSorted={false}
                  entriesPerPage={false}
                  showTotalEntries={false}
                  noEndBorder
                />
                <TablePagination
                  rowsPerPageOptions={ITEMS_PER_PAGE_OPTIONS}
                  component="div"
                  count={filteredVendors.length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={handleChangePage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                />
              </MDBox>
            </Card>
          </Grid>
        </Grid>
      </MDBox>

      {/* Vendor Details Dialog */}
      <Dialog
        open={openDetailsDialog}
        onClose={() => setOpenDetailsDialog(false)}
        fullWidth
        maxWidth="md"
        scroll="paper"
      >
        <DialogTitle>
          Vendor Details - {currentVendor?.restaurant_name}
          <Chip
            label={getStatusText(currentVendor?.isAdminVerified)}
            color={getStatusColor(currentVendor?.isAdminVerified)}
            sx={{ ml: 2 }}
          />
        </DialogTitle>
        <DialogContent dividers>
          {currentVendor && (
            <Grid container spacing={3}>
              {/* Basic Information */}
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom color="primary">
                  Basic Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2">Restaurant Name</Typography>
                    <Typography variant="body2">
                      {currentVendor.restaurant_name || "N/A"}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2">Owner Name</Typography>
                    <Typography variant="body2">
                      {currentVendor.owner_full_name || "N/A"}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2">Mobile Number</Typography>
                    <Typography variant="body2">{currentVendor.mobile_number || "N/A"}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2">Business Email</Typography>
                    <Typography variant="body2">{currentVendor.business_email || "N/A"}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2">WhatsApp Number</Typography>
                    <Typography variant="body2">
                      {currentVendor.whatsapp_number || "N/A"}
                    </Typography>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12}>
                <Divider />
              </Grid>

              {/* Location Information */}
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom color="primary">
                  Location Details
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2">Shop Number</Typography>
                    <Typography variant="body2">{currentVendor.shop_num || "N/A"}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2">Floor</Typography>
                    <Typography variant="body2">{currentVendor.floor || "N/A"}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2">Building Complex</Typography>
                    <Typography variant="body2">
                      {currentVendor.building_complex_name || "N/A"}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2">Pincode</Typography>
                    <Typography variant="body2">{currentVendor.pincode || "N/A"}</Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="subtitle2">Landmark</Typography>
                    <Typography variant="body2">{currentVendor.landmark || "N/A"}</Typography>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12}>
                <Divider />
              </Grid>

              {/* Business Documents */}
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom color="primary">
                  Business Documents
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2">GSTIN</Typography>
                    <Typography variant="body2">{currentVendor.gstin || "N/A"}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2">PAN Number</Typography>
                    <Typography variant="body2">{currentVendor.pan_number || "N/A"}</Typography>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12}>
                <Divider />
              </Grid>

              {/* Working Hours */}
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom color="primary">
                  Working Hours
                </Typography>
                <WorkingHoursDisplay workingDays={currentVendor.working_days} />
              </Grid>

              <Grid item xs={12}>
                <Divider />
              </Grid>

              {/* Images */}
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom color="primary">
                  Restaurant Images
                </Typography>
                <Grid container spacing={2}>
                  {currentVendor.front_pic_url && (
                    <Grid item xs={12} sm={6} md={4}>
                      <Typography variant="subtitle2" gutterBottom>
                        Front View
                      </Typography>
                      <img
                        src={getFullImageUrl(currentVendor.front_pic_url)}
                        alt="Front View"
                        style={{
                          width: "100%",
                          maxHeight: 200,
                          objectFit: "cover",
                          borderRadius: 8,
                        }}
                      />
                    </Grid>
                  )}
                  {currentVendor.left_angle_pic_url && (
                    <Grid item xs={12} sm={6} md={4}>
                      <Typography variant="subtitle2" gutterBottom>
                        Left Angle
                      </Typography>
                      <img
                        src={getFullImageUrl(currentVendor.left_angle_pic_url)}
                        alt="Left Angle"
                        style={{
                          width: "100%",
                          maxHeight: 200,
                          objectFit: "cover",
                          borderRadius: 8,
                        }}
                      />
                    </Grid>
                  )}
                  {currentVendor.right_angle_pic_url && (
                    <Grid item xs={12} sm={6} md={4}>
                      <Typography variant="subtitle2" gutterBottom>
                        Right Angle
                      </Typography>
                      <img
                        src={getFullImageUrl(currentVendor.right_angle_pic_url)}
                        alt="Right Angle"
                        style={{
                          width: "100%",
                          maxHeight: 200,
                          objectFit: "cover",
                          borderRadius: 8,
                        }}
                      />
                    </Grid>
                  )}
                  {currentVendor.kitchen_pic_url && (
                    <Grid item xs={12} sm={6} md={4}>
                      <Typography variant="subtitle2" gutterBottom>
                        Kitchen
                      </Typography>
                      <img
                        src={getFullImageUrl(currentVendor.kitchen_pic_url)}
                        alt="Kitchen"
                        style={{
                          width: "100%",
                          maxHeight: 200,
                          objectFit: "cover",
                          borderRadius: 8,
                        }}
                      />
                    </Grid>
                  )}
                </Grid>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDetailsDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Status Confirmation Dialog */}
      <Dialog
        open={openStatusDialog}
        onClose={() => setOpenStatusDialog(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Confirm {statusAction === "approve" ? "Approval" : "Rejection"}</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to {statusAction} vendor{" "}
            <strong>{currentVendor?.restaurant_name}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenStatusDialog(false)}>Cancel</Button>
          <Button
            onClick={confirmStatusChange}
            color={statusAction === "approve" ? "success" : "error"}
            variant="contained"
          >
            {statusAction === "approve" ? "Approve" : "Reject"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: "100%" }}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      <Footer />
    </DashboardLayout>
  );
}

Vendors.propTypes = {
  row: PropTypes.shape({
    original: PropTypes.shape({
      id: PropTypes.number.isRequired,
      restaurant_name: PropTypes.string,
      owner_full_name: PropTypes.string,
      mobile_number: PropTypes.string,
      business_email: PropTypes.string,
      shop_num: PropTypes.string,
      building_complex_name: PropTypes.string,
      pincode: PropTypes.string,
      landmark: PropTypes.string,
      gstin: PropTypes.string,
      pan_number: PropTypes.string,
      isAdminVerified: PropTypes.number,
      isVerified: PropTypes.number,
      front_pic_url: PropTypes.string,
      left_angle_pic_url: PropTypes.string,
      right_angle_pic_url: PropTypes.string,
      kitchen_pic_url: PropTypes.string,
      working_days: PropTypes.array,
    }).isRequired,
  }),
};

Vendors.defaultProps = {
  row: { original: {} },
};

export default Vendors;
