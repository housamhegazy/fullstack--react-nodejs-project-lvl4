import {
  Alert,
  Box,
  Button,
  Divider,
  IconButton,
  Paper,
  Skeleton,
  Tooltip,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { Delete, Edit, RemoveRedEye } from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios"; // استيراد Axios
import Swal from "sweetalert2";
import { useSelector } from "react-redux";
import { readListCache, writeListCache } from "../../utils/perf";
const Customers = () => {
  const {user,isAuthenticated,isLoadingAuth} = useSelector(state => state.auth);

  const navigate = useNavigate();
  const cacheKey = user?._id ? `customers-cache:${user._id}` : null;
  const [customers, setcustomers] = useState(() => {
    const cached = cacheKey ? readListCache(cacheKey) : null;
    return Array.isArray(cached) ? cached : [];
  }); // State to store fetched customers (seeded from cache for instant render)
  const [loading, setLoading] = useState(customers.length < 1); // Skeleton only when nothing cached
  const [error, setError] = useState(null); // State for error messages

  // Function to fetch all customers
  // useCache=false after delete/delete-all so stale cached rows never flash back.
  const fetchcustomers = async (useCache = true) => {
    const userId = user?._id;
    const key = userId ? `customers-cache:${userId}` : null;
    const cached = useCache && key ? readListCache(key) : null;
    const hasCached = Array.isArray(cached) && cached.length > 0;
    if (hasCached) setcustomers(cached); // render cached instantly, refetch below
    // Only show the skeleton when there is nothing (cached or current) to show.
    setLoading(!hasCached && customers.length < 1);
    setError(null); // Clear previous errors
    try {
      console.log("FULL URL = ", `${import.meta.env.VITE_BACKEND_URL}/api/allcustomers/${userId}`);
      const response = await axios.get(
        // @ts-ignore
        `${import.meta.env.VITE_BACKEND_URL}/api/allcustomers/${userId}`,
        {
          withCredentials: true,
        }
      );
      const fresh = Array.isArray(response.data) ? response.data : [];
      setcustomers(fresh);
      if (key) writeListCache(key, fresh);
    } catch (err) {
      console.error("Failed to fetch customers:", err);
      // Keep showing cached/current rows instead of an error page if we have any.
      if (!hasCached && customers.length < 1) {
        setError("Failed to load customers. Please try again later.");
      }
    } finally {
      setLoading(false);
    }
  };

  // useEffect to call fetchcustomers when the component mounts
  useEffect(() => {
    if (!user && !isAuthenticated) {
      navigate("/signin", { replace: true });
    }
    fetchcustomers();
  }, []); // Empty dependency array means this runs once on mount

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
      try {
        await axios.delete(
          `${import.meta.env.VITE_BACKEND_URL}/api/deletecustomer/${customerId}/${
            user && user._id
          }`,
          {
            withCredentials: true,
          }
        );
        fetchcustomers(false);
        // عرض رسالة نجاح بعد الحذف
        Swal.fire("Deleted!", "The customer has been deleted.", "success");
      } catch (err) {
        console.error("Failed to delete customer:", err);
        setError("Failed to delete customer. Please try again later.");
      } finally {
        console.log("done");
      }
    }
  };
  const handledeleteAll = async (customerId) => {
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
      try {
        await axios.delete(
          `${import.meta.env.VITE_BACKEND_URL}/api/deleteallcustomers/${user && user._id}`,
          {
            withCredentials: true,
          }
        );
        fetchcustomers(false);
        // عرض رسالة نجاح بعد الحذف
        Swal.fire("Deleted!", "The customer has been deleted.", "success");
      } catch (err) {
        console.error("Failed to delete customer:", err);
        setError("Failed to delete customer. Please try again later.");
      } finally {
        console.log("done");
      }
    }
  };

  if (error) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "80vh",
        }}
      >
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }
  if (loading && customers.length < 1) {
    return (
      <Box aria-busy="true" aria-label="Loading customers">
        <Typography sx={{ textAlign: "center" }} component={"h4"} variant="h6">
          All Customers
        </Typography>
        <TableContainer component={Paper} sx={{ mt: 2 }}>
          <Table sx={{ minWidth: 650 }} aria-label="loading customers">
            <TableHead>
              <TableRow>
                {["Name", "Age", "Phone", "Country", "Email", "Action"].map(
                  (head) => (
                    <TableCell key={head} align="center">
                      {head}
                    </TableCell>
                  )
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {[...Array(6)].map((_, row) => (
                <TableRow key={row}>
                  {[...Array(6)].map((__, cell) => (
                    <TableCell key={cell} align="center">
                      <Skeleton variant="text" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    );
  }
  if (customers.length < 1) {
    return (
      <Typography
        sx={{ textAlign: "center" }}
        component={"h4"}
        variant="h6"
        color="inherit"
      >
        {" "}
        No Customers Yet , Add New from <Link to={"./AddCustomer"}>Here</Link>
      </Typography>
    );
  }
  return (
    <Box>
      <Typography
        sx={{ textAlign: "center" }}
        component={"h4"}
        variant="h6"
        color="inherit"
      >
        {" "}
        All Customers
      </Typography>

    {/* delete all */}
    <Tooltip title="Delete All Customers">
      <IconButton
        // variant="contained"
        color="error"
        sx={{ float: "right", mb: "20px", textTransform: "lowerCase",fontSize:"12px" }}
        onClick={() => {
          handledeleteAll();
        }}
      >
        <Delete /> 
      </IconButton>
    </Tooltip>
      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }} aria-label="caption table">
          <caption>housam hegazy 2025</caption>
          <TableHead>
            <TableRow>
              <TableCell align="center">Name</TableCell>
              <TableCell align="center">Age</TableCell>
              <TableCell align="center">Phone</TableCell>
              <TableCell align="center">Country</TableCell>
              <TableCell align="center">Email</TableCell>
              <TableCell align="center">Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {customers.map((customer) => {
              return (
                <TableRow key={customer._id}>
                  <TableCell align="center" component="th" scope="row">
                    {customer.firstName} {customer.lastName}
                  </TableCell>
                  <TableCell align="center">{customer.age}</TableCell>
                  <TableCell align="center">{customer.phoneNumber}</TableCell>
                  <TableCell align="center">{customer.country}</TableCell>
                  <TableCell align="center">{customer.email}</TableCell>
                  <TableCell align="center">
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "row",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <IconButton
                        onClick={() => {
                          navigate(`./view/${customer._id}`);
                        }}
                      >
                        <RemoveRedEye />
                      </IconButton>
                      <IconButton
                        onClick={() => {
                          navigate(`./edite/${customer._id}`);
                        }}
                      >
                        <Edit />
                      </IconButton>
                      <IconButton
                        onClick={() => {
                          deleteFunc(customer._id);
                        }}
                      >
                        <Delete color="error" />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default Customers;
