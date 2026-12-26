import React, { useState } from "react";
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  Avatar,
  Grid,
  Alert,
  CircularProgress,
  IconButton,
  Tooltip,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { DeleteForever, Edit } from "@mui/icons-material";
import { useSelector } from "react-redux";
import { cloudinaryUrl } from "../utils/perf";

const EditProfile = () => {
  const navigate = useNavigate();
  const { user, isLoadingAuth } = useSelector(
    // @ts-ignore
    (state) => state.auth
  );
  const [formData, setFormData] = useState({
    fullName: user?.fullName || "",
    email: user?.email || "",
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // نفترض أن لديك متغير لحالة التحميل
  const [isDeleting, setIsDeleting] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Basic validation
    if (!formData.fullName || !formData.email) {
      setError("Please fill all fields");
      setLoading(false);
      return;
    }
    // Check if email is different and account is from external provider
    if (
      user &&
      user.provider &&
      user.provider.length > 0 &&
      user.provider.includes("local")
    ) {
      if (formData.email !== user.email) {
        setError(
          "Email cannot be changed if linked to external providers (Google, Facebook, Twitter)."
        );
        setLoading(false);
        return;
      }
    }
    // Create FormData for multipart upload
    const data = new FormData();
    data.append("fullName", formData.fullName);
    data.append("email", formData.email);
    if (selectedFile) {
      data.append("avatar", selectedFile);
    }

    try {
      await axios.put(
        // @ts-ignore
        `${import.meta.env.VITE_BACKEND_URL}/api/users/update-profile`, // Adjust URL
        data,
        {
          withCredentials: true, // For session/auth
        }
      );

      Swal.fire("Success!", "Profile updated successfully", "success");
      // refetch();
      navigate("/profile"); // Redirect to profile or home
    } catch (err) {
      console.error("Update error:", err);
      setError(err.response?.data?.message || "Update failed");
      Swal.fire(
        "Error!",
        err.response?.data?.message || "Update failed",
        "error"
      );
    } finally {
      setLoading(false);
      setSelectedFile(null);
      setPreview(null); // يفضل تفريغ المعاينة أيضاً
      // 💡 الخطوة الحاسمة: تفريغ قيمة حقل الإدخال في DOM
      const fileInput = document.getElementById("avatar-upload");
      if (fileInput) {
        // @ts-ignore
        fileInput.value = ""; // ⬅️ هذا هو ما يفرغ الملف القديم من الذاكرة
      }
    }
  };
  const handleDeleteProfilePhoto = async () => {
    const userId = user._id;
    if (!user || !user._id) {
      throw new Error("User ID is missing.");
    }
    const result = await Swal.fire({
      title: "Are you sure?  ",
      text: "you won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    });
    if (result.isConfirmed) {
      setIsDeleting(true);
      try {
        const response = await fetch(
          // @ts-ignore
          `${import.meta.env.VITE_BACKEND_URL}/api/deleteprofilephoto/${userId}`,
          {
            method: "delete",
            credentials: "include",
          }
        );
        if (response.ok) {
          const updatedUser = await response.json();
          console.log(updatedUser.avatar);
          await Swal.fire("Deleted!", "photo deleted successfully", "success");
          setPreview(updatedUser.avatar);
        } else {
          const errorData = await response.json();
          throw new Error(errorData.message || "failed to delete account");
        }
      } catch (error) {
        console.error("Deletion Failed:", error); // تسجيل الخطأ كاملاً
        // عرض رسالة الخطأ للمستخدم
        Swal.fire(
          "Error",
          error.message || "failed to delete account",
          "error"
        );
      } finally {
        setIsDeleting(false);
      }
    }
  };
  if (isLoadingAuth) {
    return <CircularProgress />;
  }

  if (!user || isLoadingAuth) {
    return <Alert severity="error">Error loading user data</Alert>;
  }

  return (
    <Container component="main" maxWidth="md" sx={{ py: 4 }}>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          p: 4,
          borderRadius: 2,
          boxShadow: 3,
          bgcolor: "background.paper",
          transition: "box-shadow 0.3s ease-in-out", // تأثير انتقالي للظل
          "&:hover": { boxShadow: 6 }, // ظل أكبر عند التمرير
        }}
      >
        <Typography
          component="h1"
          variant="h4"
          sx={{ mb: 3, fontWeight: "bold", color: "#1976d2" }}
        >
          Edit Profile
        </Typography>
        {error && (
          <Alert
            severity="error"
            sx={{ width: "100%", mb: 2, borderRadius: 1 }}
          >
            {error}
          </Alert>
        )}

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ mt: 1, width: "100%" }}
        >
          <Grid container spacing={3} alignItems="center" direction={"column"}>
            {/* Form Fields */}
            <Grid>
              <TextField
                required
                fullWidth
                id="fullName"
                label="Full Name"
                name="fullName"
                value={formData.fullName} // استخدم value بدلاً من defaultValue للسيطرة
                onChange={handleInputChange}
                variant="outlined"
                sx={{ mb: 2, "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
              />
            </Grid>
            <Grid>
              <TextField
                required
                fullWidth
                id="email"
                label="Email"
                name="email"
                type="email"
                value={formData.email} // استخدم value بدلاً من defaultValue
                onChange={handleInputChange}
                variant="outlined"
                sx={{ mb: 2, "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                disabled={
                  user?.providers && user.providers.some((p) => p !== "local")
                } // تعطيل إذا كان هناك مزود خارجي
                InputProps={{
                  readOnly:
                    user?.providers &&
                    user.providers.some((p) => p !== "local"), // جعل الحقل غير قابل للتعديل
                }}
              />
            </Grid>

            {/* Upload Section */}
            <Grid sx={{ textAlign: "center", mb: 2 }}>
              <Box
                sx={{
                  position: "relative",
                  width: 120, // عرض يكفي للصورة + الأزرار
                  height: 120, // ارتفاع يكفي للصورة
                  mx: "auto",
                  mb: 3,
                }}
              >
                {/* 1. الصورة الشخصية الحالية أو المعاينة */}
                <Avatar
                  // استخدم الصورة الموجودة في الـ 'user' أو 'preview' إذا كان يتم الرفع
                  src={cloudinaryUrl(preview || user?.avatar || "path/to/default/avatar.png")}
                  slotProps={{ img: { loading: "lazy", decoding: "async" } }}
                  sx={{ width: 100, height: 100, mx: "auto" }}
                />

                {/* 2. حاوية الأزرار في موضع مطلق */}
                <Box
                  sx={{
                    position: "absolute",
                    top: 17,
                    right: -14,
                    display: "flex",
                    flexDirection: "column",
                    gap: 0.5,
                  }}
                >
                  {/* زر التعديل/الرفع (يفتح مربع اختيار الملف) */}
                  <label htmlFor="avatar-upload-input">
                  <Tooltip title=" edit photo ">
                    <IconButton
                      component="span" // يجعله يعمل كزر لـ Label
                      color="secondary"
                      size="small"
                      // title=" edit photo"
                      
                    >
                      <Edit fontSize="small" />
                    </IconButton>
                  </Tooltip>
                    
                  </label>

                  {/* الحقل المخفي لاختيار الملف (ضروري لـ label) */}
                  <input
                    accept="image/*"
                    id="avatar-upload-input"
                    type="file"
                    style={{ display: "none" }}
                    onChange={handleFileChange} // ربط بدالة اختيار الملف
                  />

                  {/* زر الحذف */}
                  <IconButton
                    color="error"
                    size="small"
                    title=" remove profile photo"
                    onClick={handleDeleteProfilePhoto} // ربط بدالة الحذف
                    disabled={
                      isDeleting ||
                      !user?.avatar ||
                      user?.avatar.includes("default")
                    } // تعطيل إذا كانت افتراضية
                  >
                    <DeleteForever fontSize="small" />
                  </IconButton>
                </Box>
              </Box>
            </Grid>

            {/* Buttons Section */}
            <Grid
              sx={{
                display: "flex",
                justifyContent: "space-between",
                gap: 2,
                flexDirection: { xs: "column", md: "row" },
              }}
            >
              <Button
                type="submit"
                variant="contained"
                color="primary"
                sx={{
                  flex: 1,
                  // py: 1.5,
                  fontSize: "14px",
                  textTransform: "lowerCase",
                  borderRadius: 2,
                  boxShadow: 2,
                  "&:hover": { boxShadow: 4, backgroundColor: "#1565c0" },
                }}
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} /> : null}
              >
                {loading ? "Updating..." : "Update Profile"}
              </Button>
              <Button
                variant="outlined"
                color="secondary"
                sx={{
                  flex: 1,
                  fontSize: "14px",
                  textTransform: "lowerCase",
                  // py: 1.5,
                  borderRadius: 2,
                  borderColor: "#d32f2f",
                  color: "#d32f2f",
                  "&:hover": {
                    borderColor: "#b71c1c",
                    backgroundColor: "rgba(211, 47, 47, 0.1)",
                  },
                }}
                onClick={() => navigate("/forgot-password")}
              >
                Change Password
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Box>
    </Container>
  );
};

export default EditProfile;
