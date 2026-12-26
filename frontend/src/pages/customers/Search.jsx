import React, { useEffect, useState } from "react";
import {
  Container,
  Box,
  Typography,
  CssBaseline,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Alert,
  CircularProgress,
  Skeleton,
} from "@mui/material";
import { Link as RouterLink, useLocation } from "react-router-dom";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import axios from "axios";
import Swal from "sweetalert2";
import { useSelector } from "react-redux";

function Search() {
  const { user, isLoadingAuth } = useSelector(
    // @ts-ignore
    (state) => state.auth
  );

  const location = useLocation(); // لتغيير قيمة البحث في عنوان ال url اثناء تغيير البحث
  const [searchResults, setSearchResults] = useState([]); // نتائج البحث التي تم جلبها من الباك اند
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [backendMessage, setBackendMessage] = useState(null); // <--- إضافة حالة لرسالة الـ Backend
  const [currentSearchValue, setCurrentSearchValue] = useState(""); //input value

  //===============================================================================
  //FETCH SEARCH Result
  const fetchSearchResults = async () => {
    const params = new URLSearchParams(location.search); // استخراج query parameters
    const searchTerm = params.get("svalue"); // الحصول على قيمة المعامل 'svalue'
    setCurrentSearchValue(searchTerm || ""); // لتخزين وعرض مصطلح البحث الحالي
    setBackendMessage(null); // <--- مسح الرسالة السابقة عند جلب بيانات جديدة
    setSearchResults([]); // مسح النتائج السابقة
    setLoading(true);
    try {
      const userId = user._id;
      // إذا لم يكن هناك searchTerm، Backend الخاص بك سيعالج ذلك (إرجاع الكل أو لا شيء)
      const response = await axios.get(
        // @ts-ignore
        `${import.meta.env.VITE_BACKEND_URL}/api/search/${userId}?svalue=${encodeURIComponent(
          searchTerm || ""
        )}`,
        {
          withCredentials: true,
        }
      );
      // <--- التحقق هنا مما إذا كانت الاستجابة تحتوي على 'message'
      if (response.data && response.data.message) {
        setBackendMessage(response.data.message);
      } else {
        setSearchResults(response.data);
      }
    } catch (err) {
      console.error("Failed to fetch search results:", err);
      setError(
        err.response?.data?.message ||
          "Failed to load search results. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };
useEffect(() => {
  fetchSearchResults();
}, [location.search]); 
  // delete function
  const deleteFunc = async (customerId) => {
    // عرض رسالة التأكيد من SweetAlert2
    const result = await Swal.fire({
      title: "Are you sure?", // عنوان الرسالة
      text: "You won't be able to revert this!", // نص الرسالة
      icon: "warning", // أيقونة التحذير
      showCancelButton: true, // إظهار زر الإلغاء
      confirmButtonColor: "#d33", // لون الزر "نعم، احذف!" (أحمر)
      cancelButtonColor: "#3085d6", // لون الزر "إلغاء" (أزرق)
      confirmButtonText: "Yes, delete it!", // نص الزر "نعم، احذف!"
    });

    // إذا أكد المستخدم الحذف
    if (result.isConfirmed) {
      const userId = user._id;
      try {
        // @ts-ignore
        await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/deletecustomer/${customerId}/${userId}`, {
          withCredentials: true,
        });
        fetchSearchResults();
        // عرض رسالة نجاح بعد الحذف
        Swal.fire("Deleted!", "The customer has been deleted.", "success");
      } catch (err) {
        console.error("Failed to delete customer:", err);
        Swal.fire("Error!", "Failed to delete customer.", "error");
      } 
    }
  };

  if (isLoadingAuth) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "80vh",
          flexDirection: "column",
        }}
      >
        <CircularProgress />
        <Typography sx={{ mt: 2 }}>Searching...</Typography>
      </Box>
    );
  }
  if (loading) {
    return (
      <Container component="main" maxWidth="lg" sx={{ py: 4 }} aria-busy="true" aria-label="Loading search results">
        <Skeleton variant="text" width="40%" height={48} sx={{ mx: "auto", mb: 4 }} />
        <TableContainer component={Paper} sx={{ width: "100%" }}>
          <Table sx={{ minWidth: 650 }} aria-label="loading search results">
            <TableBody>
              {[...Array(6)].map((_, row) => (
                <TableRow key={row}>
                  {[...Array(6)].map((__, cell) => (
                    <TableCell key={cell}>
                      <Skeleton variant="text" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Container>
    );
  }

  return (
    <Container component="main" maxWidth="lg" sx={{ py: 4 }}>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: { xs: 2, md: 4 },
          borderRadius: 2,
          boxShadow: 3,
          bgcolor: "background.paper",
          mt: 4,
        }}
      >
        <Typography
          component="h1"
          variant="h4"
          sx={{ mb: 4, width: "100%", textAlign: "center" }}
        >
          Search Results{" "}
          {currentSearchValue ? `for "${currentSearchValue}"` : ""}{" "}
          {/* تحديث العنوان */}
        </Typography>
        {/* <--- عرض رسالة الـ Backend إذا كانت موجودة */}
        {backendMessage && (
          <Alert severity="info" sx={{ mt: 2 }}>
            {backendMessage}
          </Alert>
        )}
        {/* <--- عرض الجدول فقط إذا كانت هناك نتائج بحث وليس هناك رسالة من الـ Backend */}

        {!backendMessage && searchResults?.length > 0 ? (
          <TableContainer component={Paper} sx={{ width: "100%" }}>
            <Table sx={{ minWidth: 650 }} aria-label="search results table">
              <TableHead>
                <TableRow>
                  <TableCell>#</TableCell>
                  <TableCell>Full Name</TableCell>
                  <TableCell>Gender</TableCell>
                  <TableCell>Country</TableCell>
                  <TableCell>Age</TableCell>
                  <TableCell align="center">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {searchResults.map((customer, index) => (
                  <TableRow key={customer._id}>
                    <TableCell component="th" scope="row">
                      {index + 1}
                    </TableCell>
                    <TableCell>
                      {customer.firstName} {customer.lastName}
                    </TableCell>
                    <TableCell>{customer.gender}</TableCell>
                    <TableCell>{customer.country}</TableCell>
                    <TableCell>{customer.age}</TableCell>
                    <TableCell align="center">
                      <Button
                        component={RouterLink}
                        to={`/view/${customer._id}`} // Link to a dummy view page
                        variant="contained"
                        color="primary"
                        size="small"
                        sx={{ minWidth: 0, p: "5px", mr: 1 }}
                        title="View details"
                      >
                        <VisibilityIcon fontSize="small" />
                      </Button>
                      <Button
                        component={RouterLink}
                        to={`/edite/${customer._id}`} // Link to a dummy edit page
                        variant="contained"
                        color="primary"
                        size="small"
                        sx={{ minWidth: 0, p: "5px", mr: 1 }}
                        title="Edit customer"
                      >
                        <EditIcon fontSize="small" />
                      </Button>
                      <Button
                        onClick={() => {
                          const customerId = customer._id;
                          deleteFunc(customerId);
                        }}
                        variant="contained"
                        color="error"
                        size="small"
                        sx={{ minWidth: 0, p: "5px" }}
                        title="Delete customer"
                        // No onClick handler as per requirement for no functions
                      >
                        <DeleteIcon fontSize="small" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          // <--- عرض رسالة "No customers found" فقط إذا لم تكن هناك رسالة من الـ Backend
          // وهذا يعني أن البحث تم بقيمة غير فارغة ولكن لا توجد نتائج
          !backendMessage && (
            <Typography variant="h6" color="text.secondary" sx={{ mt: 4 }}>
              No customers found matching your search.
            </Typography>
          )
        )}
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Box>
    </Container>
  );
}

export default Search;
