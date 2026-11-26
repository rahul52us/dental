"use client";
import React, { useEffect, useState, useCallback, useMemo } from "react";
import axios from "axios";
import {
  Box,
  VStack,
  Text,
  IconButton,
  Tooltip,
  Icon,
  HStack,
  Badge,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Divider,
  SimpleGrid,
  Button,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Spinner,
  Center,
  Input,
  Heading,
  Textarea,
  Select,
  Flex,
  Circle,
  InputGroup,
  InputRightElement,
  useBreakpointValue,
  useColorModeValue,
} from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { FiTrash2, FiActivity, FiUser, FiChevronDown, FiClock, FiFileText, FiEye, FiEdit, FiPrinter, FiPlus, FiPackage, FiDownload, FiBarChart2, FiCalendar, FiSearch, FiDollarSign, FiGrid, FiList, FiCheckCircle } from "react-icons/fi";
import { Formik, Form } from "formik";
import CustomInput from "../../../component/config/component/customInput/CustomInput";
import { Grid } from "@chakra-ui/react";
import stores from "../../../store/stores";
import { formatDate } from "../../../component/config/utils/dateUtils";
import CustomDrawer from "../../../component/common/Drawer/CustomDrawer";
import TreatmentDetailsView from "../../toothTreatment/element/TreatmentDetailsView";
import WorkDoneForm from "./WorkDoneForm";
import AppointmentList from "../../appointments/Appointments";
import CreatableSelect from 'react-select/creatable';
import { adultTeeth, childTeeth } from "../../../component/common/TeethModel/DentalChartComponent/utils/teethData";
import PatientAccountHistory from "../../patients/component/patient/PatientAccountHistory";
import CustomTable from "../../../component/config/component/CustomTable/CustomTable";
import Pagination from "../../../component/config/component/pagination/Pagination";
import PdfPreviewFrame from "../../../component/common/PdfPreviewFrame";
import { CardListSkeleton, TableSkeleton } from "../../../component/common/Loader/ContentSkeleton";
import { downloadBlobOrBase64, openFileExternally } from "../../../config/utils/fileDownload";

interface WorkDoneListProps {
  patientDetails: any;
  treatmentId?: string; // Add this prop
  onEdit?: (record: any) => void; // Add this prop
}

const getLocalDateString = (dateInput?: any) => {
  const d = dateInput ? new Date(dateInput) : new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const SittingAssigner = ({ dt, onSave }: { dt: any, onSave: () => void }) => {
  const [val, setVal] = useState<string>(dt.sittingNo ? String(dt.sittingNo) : "");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!val || val === String(dt.sittingNo)) return;
    setLoading(true);
    try {
      await stores.workDoneStore.assignSittingNo({ workDoneId: dt._id, sittingNo: Number(val) });
      stores.auth.openNotification({ type: "success", title: "Sitting Assigned", message: "Sitting number updated successfully." });
      onSave();
    } catch (err: any) {
      stores.auth.openNotification({ type: "error", title: "Error", message: err?.message || "Failed to assign sitting" });
    } finally {
      setLoading(false);
    }
  };

  const assignerBg = useColorModeValue("white", "gray.800");
  const assignerBorder = useColorModeValue("gray.300", "gray.600");
  const assignerText = useColorModeValue("gray.800", "gray.100");

  return (
    <Flex
      align="center"
      border="1px solid"
      borderColor={assignerBorder}
      borderRadius="lg"
      bg={assignerBg}
      w="100px"
      overflow="hidden"
      _focusWithin={{ borderColor: "blue.500", boxShadow: "0 0 0 1px #3182ce" }}
    >
      <Input
        variant="unstyled"
        size="sm"
        textAlign="center"
        placeholder="No."
        value={val}
        color={assignerText}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleSave();
        }}
        isDisabled={!stores.auth.hasPermission('workdone', 'edit')}
        px={2}
        h="32px"
      />
      <Divider orientation="vertical" h="20px" borderColor={assignerBorder} />
      <IconButton
        size="sm"
        variant="ghost"
        aria-label="Save Sitting"
        icon={loading ? <Spinner size="xs" /> : <FiCheckCircle />}
        colorScheme="blue"
        onClick={handleSave}
        isDisabled={!stores.auth.hasPermission('workdone', 'edit') || loading || val === String(dt.sittingNo)}
        minW="32px"
        h="32px"
        borderRadius="0"
        _hover={{ bg: useColorModeValue("blue.50", "whiteAlpha.100"), color: "blue.400" }}
      />
    </Flex>
  );
};

const WorkDoneList = observer(({ patientDetails, treatmentId, onEdit }: WorkDoneListProps) => {
  const isMobile = useBreakpointValue({ base: true, md: false });

  // Dark mode color tokens
  const cardBg = useColorModeValue("white", "gray.800");
  const inputBg = useColorModeValue("white", "gray.800");
  const subtleBg = useColorModeValue("gray.50", "gray.700");
  const borderSubtle = useColorModeValue("gray.200", "gray.700");
  const borderLight = useColorModeValue("gray.100", "gray.700");
  const textPrimary = useColorModeValue("gray.800", "gray.100");
  const textSecondary = useColorModeValue("gray.700", "gray.200");
  const textMuted = useColorModeValue("gray.600", "gray.400");
  const textFaint = useColorModeValue("gray.500", "gray.400");
  const blueNoteBg = useColorModeValue("blue.50", "whiteAlpha.100");
  const blueNoteText = useColorModeValue("gray.800", "gray.100");


  const getToothNameParts = (toothId: string, fallbackPosition?: string, fallbackSide?: string) => {
    if (!toothId) {
      const line1 = `${fallbackSide || ""} ${fallbackPosition || ""}`.trim().toUpperCase();
      return { line1: line1 || "GENERAL", line2: "" };
    }
    const extractedToothId = typeof toothId === 'object' && toothId !== null ? (toothId as any).id1 || (toothId as any).universal || "" : toothId;
    const idStr = String(extractedToothId).trim();
    const tooth = adultTeeth.find(t => t.id === idStr) || childTeeth.find(t => t.id === idStr);
    if (!tooth) {
      const line1 = `${fallbackSide || ""} ${fallbackPosition || ""}`.trim().toUpperCase();
      return { line1: line1 || "GENERAL", line2: "" };
    }

    const line1 = `${tooth.side} ${tooth.position}`.toUpperCase();
    let line2 = tooth.name;
    line2 = line2.replace(/primary/gi, "").trim();
    const sideRegex = new RegExp(tooth.side, "gi");
    const posRegex = new RegExp(tooth.position, "gi");
    line2 = line2.replace(sideRegex, "").replace(posRegex, "").trim();
    line2 = line2.replace(/\s+/g, " ").toUpperCase();

    return { line1, line2 };
  };

  const getToothName = (toothId: string) => {
    if (!toothId) return "";
    const extractedToothId = typeof toothId === 'object' && toothId !== null ? (toothId as any).id1 || (toothId as any).universal || "" : toothId;
    const idStr = String(extractedToothId).trim();
    const tooth = adultTeeth.find(t => t.id === idStr) || childTeeth.find(t => t.id === idStr);
    return tooth ? tooth.name : "";
  };

  const {
    workDoneStore: { workDone, getWorkDone, deleteWorkDone, updateWorkDone, getWorkDoneCountByDate },
    toothTreatmentStore: { updateToothTreatment },
    auth: { openNotification, userType },
  } = stores;

  const [currentPage, setCurrentPage] = useState(1);
  const [openView, setOpenView] = useState({ open: false, data: null as any });
  const [deleteModal, setDeleteModal] = useState({ open: false, id: "" });
  const [completePlanModal, setCompletePlanModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isCompletingPlan, setIsCompletingPlan] = useState(false);
  const [openPrintModal, setOpenPrintModal] = useState({ open: false, id: "", patientId: "", date: "" });
  const [openDailyReportModal, setOpenDailyReportModal] = useState({ open: false });
  const [openFilteredReportModal, setOpenFilteredReportModal] = useState({ open: false });
  const [openAccountDetails, setOpenAccountDetails] = useState({ open: false });
  const [openAppointment, setOpenAppointment] = useState({ open: false, data: null as any });
  const [tablePreviewDrawer, setTablePreviewDrawer] = useState({ open: false, url: "" });
  const [isDownloadingData, setIsDownloadingData] = useState(false);

  const [selectedDateFilter, setSelectedDateFilter] = useState<string | null>(null);
  const [isCountModalOpen, setIsCountModalOpen] = useState(false);
  const [countSearch, setCountSearch] = useState("");
  const [backendCounts, setBackendCounts] = useState<any[]>([]);
  const [isCounting, setIsCounting] = useState(false);

  const [searchTooth, setSearchTooth] = useState("");
  const [debouncedSearchTooth, setDebouncedSearchTooth] = useState("");
  const [sittingNoSearch, setSittingNoSearch] = useState<any[]>([]);
  const [debouncedSittingNoSearch, setDebouncedSittingNoSearch] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [isTableView, setIsTableView] = useState<"card" | "table">("card");

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTooth(searchTooth);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchTooth]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSittingNoSearch((prev) => {
        // Prevent state update if both are empty arrays to avoid re-renders on mount
        if (prev?.length === 0 && sittingNoSearch?.length === 0) return prev;
        return sittingNoSearch;
      });
    }, 500);
    return () => clearTimeout(handler);
  }, [sittingNoSearch]);

  const fetchRecords = useCallback(() => {
    const params: any = {
      patientId: patientDetails?._id,
      treatmentId: treatmentId,
    };
    if (selectedDateFilter) {
      params.fromDate = `${selectedDateFilter}T00:00:00.000Z`;
      params.toDate = `${selectedDateFilter}T23:59:59.999Z`;
    }
    if (debouncedSearchTooth) {
      params.search = debouncedSearchTooth;
    }
    if (statusFilter !== "all") {
      params.status = statusFilter;
    }
    if (debouncedSittingNoSearch && debouncedSittingNoSearch.length > 0) {
      params.sittingNo = debouncedSittingNoSearch.map((s: any) => s.value || s).join(',');
    }

    getWorkDone(params).catch((err) => {
      openNotification({
        type: "error",
        title: "Fetch Failed",
        message: err?.message,
      });
    });
  }, [getWorkDone, patientDetails?._id, treatmentId, selectedDateFilter, debouncedSearchTooth, statusFilter, debouncedSittingNoSearch, openNotification]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const filteredCounts = useMemo(() => {
    if (!countSearch) return backendCounts;
    return backendCounts.filter(item => {
      const dateStr = new Date(item.date).toLocaleDateString('en-IN', { dateStyle: 'long' }).toLowerCase();
      return dateStr.includes(countSearch.toLowerCase()) || item.date.includes(countSearch);
    });
  }, [backendCounts, countSearch]);

  const totalSummaryStats = useMemo(() => {
    const totalVisits = backendCounts.length;
    const totalTreatments = backendCounts.reduce((acc, curr) => acc + (curr.count || 0), 0);
    return {
      totalVisits,
      totalTreatments
    };
  }, [backendCounts]);

  const displayedRecords = useMemo(() => {
    return workDone.data || [];
  }, [workDone.data]);

  const handleDelete = async () => {
    const id = deleteModal.id;
    setIsDeleting(true);
    try {
      await deleteWorkDone(id);
      openNotification({
        type: "success",
        title: "Record Deleted",
        message: "Work done record removed successfully.",
      });
      setDeleteModal({ open: false, id: "" });
      fetchRecords();
    } catch (err: any) {
      openNotification({
        type: "error",
        title: "Delete Failed",
        message: err?.message,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleStatusChange = async (record: any, newStatus: string) => {
    try {
      // 1. Update Work Done Status
      await updateWorkDone(record._id, { status: newStatus });

      // 2. Sync with Treatment if it exists
      const treatmentObj = record.treatment;
      if (treatmentObj) {
        const tId = treatmentObj._id || treatmentObj;
        await updateToothTreatment({
          treatmentId: tId,
          status: newStatus
        });
      }

      openNotification({
        type: "success",
        title: "Status Synchronized",
        message: `Procedure and Treatment Plan updated to ${newStatus}.`,
      });
    } catch (err: any) {
      openNotification({
        type: "error",
        title: "Update Failed",
        message: err?.message,
      });
    }
  };

  const handleCompleteTreatmentPlan = async () => {
    if (!treatmentId) return;

    setIsCompletingPlan(true);
    try {
      await stores.toothTreatmentStore.completeToothTreatmentAndWorkDone(treatmentId);

      openNotification({
        type: "success",
        title: "Treatment Completed",
        message: "Treatment Plan and all entries marked as complete."
      });

      setCompletePlanModal(false);
      fetchRecords(); // Refresh the list
    } catch (err: any) {
      openNotification({
        type: "error",
        title: "Error",
        message: err?.message || "Failed to complete treatment plan."
      });
    } finally {
      setIsCompletingPlan(false);
    }
  };

  const [openEditWorkDone, setOpenEditWorkDone] = useState({ open: false, data: null as any });

  const getStatusColor = (status: string) => {
    switch (String(status || "").toUpperCase()) {
      case "COMPLETE":
      case "COMPLETED":
        return "green";
      case "PENDING":
        return "orange";
      case "INCOMPLETE":
        return "red";
      default:
        return "gray";
    }
  };

  const workDoneTableColumns = [
    {
      headerName: "Date",
      key: "date",
      type: "component",
      metaData: {
        component: (dt: any) => <Box>{formatDate(dt?.createdAt)}</Box>,
      },
      props: { row: { textAlign: "center" } },
    },
    {
      headerName: "Tooth",
      key: "tooth",
      type: "component",
      metaData: {
        component: (dt: any) => {
          const toothId = dt.tooth || dt.treatment?.tooth;
          const displayToothId = typeof toothId === 'object' && toothId !== null ? toothId.id1 || toothId.universal || "" : toothId;
          const { line1, line2 } = getToothNameParts(
            toothId,
            dt.position || dt.treatment?.position,
            dt.side || dt.treatment?.side
          );
          return (
            <Box textAlign="center">
              <Badge colorScheme="blue" variant="subtle" borderRadius="full" px={2}>
                {displayToothId || "GEN"}
              </Badge>
              <Text fontSize="xs" color="gray.500" mt={1}>
                {line1}
              </Text>
              {line2 && (
                <Text fontSize="xs" color="gray.500">
                  {line2}
                </Text>
              )}
            </Box>
          );
        },
      },
      props: { row: { textAlign: "center" } },
    },
    {
      headerName: "Doctor",
      key: "doctorName",
      type: "component",
      metaData: {
        component: (dt: any) => (
          <Box>
            <Text>{dt?.doctor?.name || "--"}</Text>
          </Box>
        ),
      },
      props: { row: { textAlign: "center" } },
    },
    {
      headerName: "Work Description",
      key: "description",
      type: "component",
      metaData: {
        component: (dt: any) => (
          <Box textAlign="left" maxW="300px">
            <Text noOfLines={2} fontSize="sm" fontWeight="semibold">{dt?.workDoneNote || dt?.toothNote || "--"}</Text>
          </Box>
        ),
      },
      props: { row: { textAlign: "left" } },
    },
    {
      headerName: "Amount",
      key: "amount",
      type: "component",
      metaData: {
        component: (dt: any) => (
          <Text fontWeight="bold" color="blue.600">₹{dt?.amount || 0}</Text>
        ),
      },
      props: { row: { textAlign: "center" } },
    },
    {
      headerName: "Sitting No",
      key: "sittingNo",
      type: "component",
      metaData: {
        component: (dt: any) => (
          <Center>
            {dt.status !== "complete" ? (
              <SittingAssigner dt={dt} onSave={fetchRecords} />
            ) : (
              <Text color="gray.500" fontSize="sm">--</Text>
            )}
          </Center>
        ),
      },
      props: { row: { textAlign: "center" } },
    },
    {
      headerName: "Status",
      key: "status",
      type: "component",
      metaData: {
        component: (dt: any) => {
          return (
            <Menu>
              <MenuButton
                as={Badge}
                cursor="pointer"
                colorScheme={getStatusColor(dt.status)}
                px={3} py={1}
                borderRadius="full"
                fontSize="xs"
                variant="solid"
                display="inline-flex"
                alignItems="center"
                disabled={!stores.auth.hasPermission('workdone', 'edit')}
              >
                <HStack spacing={1}>
                  <Text>{String(dt.status || "complete").toUpperCase()}</Text>
                  {stores.auth.hasPermission('workdone', 'edit') && <Icon as={FiChevronDown} />}
                </HStack>
              </MenuButton>
              {stores.auth.hasPermission('workdone', 'edit') && (
                <MenuList p={1} borderRadius="xl" shadow="xl" border="none">
                  {[
                    { value: "complete", label: "COMPLETE" },
                    { value: "pending", label: "PENDING" },
                    { value: "incomplete", label: "INCOMPLETE" }
                  ].map((s) => (
                    <MenuItem
                      key={s.value}
                      onClick={() => handleStatusChange(dt, s.value)}
                      fontSize="11px"
                      fontWeight="1000"
                      borderRadius="lg"
                      color={getStatusColor(s.value) + ".600"}
                    >
                      Mark as {s.label}
                    </MenuItem>
                  ))}
                </MenuList>
              )}
            </Menu>
          );
        },
      },
      props: { row: { textAlign: "center" } },
    },
    {
      headerName: "Actions",
      key: "table-actions",
      type: "component",
      metaData: {
        component: (dt: any) => (
          <HStack justify="center" spacing={1}>
            {dt.treatment && stores.auth.hasPermission('workdone', 'view') && (
              <IconButton
                size="sm"
                variant="ghost"
                colorScheme="blue"
                icon={<FiEye />}
                onClick={() => setOpenView({ open: true, data: dt })}
                aria-label="View"
              />
            )}
            <Button
              size="sm"
              variant="ghost"
              colorScheme="gray"
              onClick={() => setOpenPrintModal({
                open: true,
                id: dt._id,
                patientId: patientDetails?._id,
                date: getLocalDateString(dt.createdAt)
              })}
              px={2}
            >
              <HStack spacing={2}>
                <FiPrinter />
                <img src="/rx-tooth.jpeg" alt="Rx" style={{ width: "16px", height: "16px", borderRadius: "2px" }} />
                <Text fontSize="11px" fontWeight="bold">Prescription</Text>
              </HStack>
            </Button>
            {stores.auth.hasPermission('workdone', 'edit') && (
              <IconButton
                size="sm"
                variant="ghost"
                colorScheme="blue"
                icon={<FiEdit />}
                onClick={() => setOpenEditWorkDone({ open: true, data: dt })}
                aria-label="Edit"
              />
            )}
            {stores.auth.hasPermission('workdone', 'delete') && (
              <IconButton
                size="sm"
                variant="ghost"
                colorScheme="red"
                icon={<FiTrash2 />}
                onClick={() => setDeleteModal({ open: true, id: dt._id })}
                display={["admin", "superAdmin"].includes(userType) ? "flex" : "none"}
                aria-label="Delete"
              />
            )}
          </HStack>
        )
      },
      props: { row: { minW: 160, textAlign: "center" } },
    },
  ];

  return (
    <Box>
      {isMobile ? (
        <VStack align="stretch" spacing={2} mb={3}>
          {/* Row 1: Search Input & Status Select (Side-by-side, 36px) */}
          <HStack spacing={2} w="full">
            <HStack
              flex={1}
              bg={inputBg}
              borderRadius="12px"
              border="1px solid"
              borderColor={borderSubtle}
              px={2.5}
              h="36px"
              shadow="xs"
            >
              <Icon as={FiSearch} color="gray.400" fontSize="14px" />
              <Input
                placeholder="Search procedure, tooth..."
                variant="unstyled"
                h="100%"
                fontSize="12px"
                fontWeight="600"
                color={textPrimary}
                w="full"
                value={searchTooth}
                onChange={(e) => setSearchTooth(e.target.value)}
              />
            </HStack>

            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              bg={inputBg}
              color={textPrimary}
              borderRadius="12px"
              border="1px solid"
              borderColor={borderSubtle}
              size="sm"
              h="36px"
              w="115px"
              fontSize="11.5px"
              fontWeight="750"
              cursor="pointer"
              shadow="xs"
            >
              <option value="all">All Status</option>
              <option value="complete">Complete</option>
              <option value="pending">Pending</option>
              <option value="incomplete">Incomplete</option>
            </Select>
          </HStack>

          {/* Row 2: Horizontal Quick-Action Pill Strip (Smooth Scroll) */}
          <HStack
            spacing={2}
            overflowX="auto"
            py={0.5}
            w="full"
            sx={{ "&::-webkit-scrollbar": { display: "none" } }}
          >
            {treatmentId && (
              <Button
                size="xs"
                colorScheme="green"
                leftIcon={<FiCheckCircle />}
                borderRadius="full"
                fontWeight="800"
                h="30px"
                px={3}
                flexShrink={0}
                onClick={() => setCompletePlanModal(true)}
              >
                Complete All
              </Button>
            )}

            <Button
              size="xs"
              colorScheme="blue"
              variant="outline"
              leftIcon={<FiCalendar />}
              borderRadius="full"
              fontWeight="800"
              h="30px"
              px={3}
              flexShrink={0}
              onClick={() => {
                setIsCounting(true);
                getWorkDoneCountByDate({ patientId: patientDetails?._id, treatmentId })
                  .then((res: any) => {
                    if (res?.status === "success" || res?.success === "success" || res?.statusCode === 200) {
                      setBackendCounts(res.data || []);
                    }
                  })
                  .catch((err: any) => console.error("Failed to load counts:", err))
                  .finally(() => setIsCounting(false));
                setIsCountModalOpen(true);
              }}
            >
              Work Dates
            </Button>

            <Button
              size="xs"
              colorScheme="purple"
              variant="outline"
              leftIcon={<FiDownload />}
              borderRadius="full"
              fontWeight="800"
              h="30px"
              px={3}
              flexShrink={0}
              onClick={() => setOpenFilteredReportModal({ open: true })}
            >
              Prescription
            </Button>

            <Button
              size="xs"
              colorScheme="teal"
              variant="outline"
              leftIcon={<FiDollarSign />}
              borderRadius="full"
              fontWeight="800"
              h="30px"
              px={3}
              flexShrink={0}
              onClick={() => setOpenAccountDetails({ open: true })}
            >
              Account
            </Button>

            <Button
              size="xs"
              colorScheme="cyan"
              variant="outline"
              leftIcon={<FiDownload />}
              borderRadius="full"
              fontWeight="800"
              h="30px"
              px={3}
              flexShrink={0}
              isLoading={isDownloadingData}
              onClick={async () => {
                setIsDownloadingData(true);
                try {
                  const params: any = { treatmentId };
                  if (selectedDateFilter) {
                    params.fromDate = `${selectedDateFilter}T00:00:00.000Z`;
                    params.toDate = `${selectedDateFilter}T23:59:59.999Z`;
                  }
                  if (debouncedSearchTooth) params.search = debouncedSearchTooth;
                  if (statusFilter !== "all") params.status = statusFilter;
                  if (debouncedSittingNoSearch && debouncedSittingNoSearch.length > 0) {
                    params.sittingNo = debouncedSittingNoSearch.map((s: any) => s.value || s).join(',');
                  }
                  const res = await stores.workDoneStore.fetchFilteredTablePDFBase64(patientDetails?._id, params);
                  if (res?.data) {
                    const blob = new Blob([Uint8Array.from(atob(res.data), c => c.charCodeAt(0))], { type: 'application/pdf' });
                    const url = URL.createObjectURL(blob);
                    setTablePreviewDrawer({ open: true, url });
                  }
                } catch (err: any) {
                  openNotification({ type: "error", title: "Failed", message: err.message });
                } finally {
                  setIsDownloadingData(false);
                }
              }}
            >
              Sheet
            </Button>

            {(searchTooth || statusFilter !== "all" || selectedDateFilter) && (
              <Button
                size="xs"
                variant="ghost"
                colorScheme="red"
                borderRadius="full"
                fontWeight="800"
                h="30px"
                px={2.5}
                flexShrink={0}
                onClick={() => {
                  setSearchTooth("");
                  setSittingNoSearch([]);
                  setStatusFilter("all");
                  setSelectedDateFilter(null);
                }}
              >
                Reset
              </Button>
            )}
          </HStack>
        </VStack>
      ) : (
        <VStack align="stretch" spacing={3} mb={4}>
          <HStack justify="flex-end" w="full" spacing={2}>
            <Button
              size="sm"
              colorScheme="blue"
              variant="outline"
              leftIcon={<FiDownload />}
              borderRadius="xl"
              fontSize="11px"
              fontWeight="bold"
              onClick={() => setOpenDailyReportModal({ open: true })}
              display="none"
            >
              DOWNLOAD DAILY PRESCRIPTION
            </Button>
            {treatmentId && (
              <Button
                size="sm"
                colorScheme="green"
                variant="solid"
                leftIcon={<FiCheckCircle />}
                borderRadius="xl"
                fontSize="11px"
                fontWeight="bold"
                onClick={() => setCompletePlanModal(true)}
              >
                COMPLETE ALL WORK DONE
              </Button>
            )}

            {stores.auth.hasPermission('appointment', 'view') && (
              <Button
                size="sm"
                colorScheme="green"
                variant="solid"
                leftIcon={<FiCalendar />}
                borderRadius="xl"
                fontSize="11px"
                fontWeight="bold"
                onClick={() => setOpenAppointment({ open: true, data: patientDetails })}
              >
                Appointment
              </Button>
            )}

            <Button
              size="sm"
              colorScheme="purple"
              variant="solid"
              leftIcon={<FiDownload />}
              borderRadius="xl"
              fontSize="11px"
              fontWeight="bold"
              onClick={() => setOpenFilteredReportModal({ open: true })}
            >
              PRINT WORK AND PRESCRIPTION
            </Button>

            <HStack spacing={1}>
              <Button
                size="sm"
                colorScheme="blue"
                variant="solid"
                leftIcon={<FiCalendar />}
                borderRadius="xl"
                fontSize="11px"
                fontWeight="bold"
                onClick={() => {
                  setIsCounting(true);
                  getWorkDoneCountByDate({ patientId: patientDetails?._id, treatmentId })
                    .then((res: any) => {
                      if (res?.status === "success" || res?.success === "success" || res?.statusCode === 200) {
                        setBackendCounts(res.data || []);
                      }
                    })
                    .catch((err: any) => console.error("Failed to load counts:", err))
                    .finally(() => setIsCounting(false));
                  setIsCountModalOpen(true);
                }}
              >
                View Work Dates
              </Button>
            </HStack>
          </HStack>

          <HStack spacing={2} flex={1} justify="flex-end">
            <HStack spacing={2} bg={inputBg} borderRadius="xl" border="1px solid" borderColor={borderSubtle} px={3} mr={1} h="32px" _hover={{ borderColor: "gray.400" }} transition="all 0.2s">
              <Icon as={FiSearch} color="gray.500" fontSize="14px" />
              <Input
                placeholder="Search..."
                variant="unstyled"
                h="100%"
                fontSize="11px"
                fontWeight="bold"
                color={textPrimary}
                w="160px"
                value={searchTooth}
                onChange={(e) => setSearchTooth(e.target.value)}
              />
            </HStack>

            <Tooltip label="Sitting Number" hasArrow placement="top">
              <Box w="150px" zIndex={10}>
                <CreatableSelect
                  isMulti
                  isClearable
                  placeholder="Sit. No..."
                  value={sittingNoSearch}
                  onChange={(val: any) => setSittingNoSearch(val)}
                  options={[]}
                  styles={{
                    control: (base) => ({
                      ...base,
                      minHeight: '32px',
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      borderColor: '#E2E8F0',
                      '&:hover': { borderColor: '#CBD5E1' }
                    }),
                    valueContainer: (base) => ({ ...base, padding: '0 8px' }),
                    clearIndicator: (base) => ({ ...base, padding: '4px' }),
                    dropdownIndicator: (base) => ({ ...base, padding: '4px' }),
                    multiValue: (base) => ({ ...base, backgroundColor: '#E2E8F0' }),
                  }}
                />
              </Box>
            </Tooltip>

            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              bg={inputBg}
              color={textPrimary}
              borderRadius="xl"
              border="1px solid"
              borderColor={borderSubtle}
              size="sm"
              h="32px"
              w="140px"
              fontSize="11px"
              fontWeight="bold"
              cursor="pointer"
              _hover={{ borderColor: "gray.400" }}
            >
              <option value="all">All Status</option>
              <option value="complete">Complete</option>
              <option value="pending">Pending</option>
              <option value="incomplete">Incomplete</option>
            </Select>

            <Button
              size="sm"
              colorScheme="teal"
              variant="outline"
              leftIcon={<FiDollarSign />}
              borderRadius="xl"
              fontSize="11px"
              fontWeight="bold"
              onClick={() => setOpenAccountDetails({ open: true })}
            >
              ACCOUNT
            </Button>

            <Button
              size="sm"
              colorScheme="blue"
              variant="solid"
              leftIcon={<FiDownload />}
              borderRadius="xl"
              fontSize="11px"
              fontWeight="bold"
              isLoading={isDownloadingData}
              onClick={async () => {
                setIsDownloadingData(true);
                try {
                  const params: any = {
                    treatmentId,
                  };
                  if (selectedDateFilter) {
                    params.fromDate = `${selectedDateFilter}T00:00:00.000Z`;
                    params.toDate = `${selectedDateFilter}T23:59:59.999Z`;
                  }
                  if (debouncedSearchTooth) params.search = debouncedSearchTooth;
                  if (statusFilter !== "all") params.status = statusFilter;
                  if (debouncedSittingNoSearch && debouncedSittingNoSearch.length > 0) {
                    params.sittingNo = debouncedSittingNoSearch.map((s: any) => s.value || s).join(',');
                  }

                  const res = await stores.workDoneStore.fetchFilteredTablePDFBase64(patientDetails?._id, params);
                  if (res?.data) {
                    const blob = new Blob([Uint8Array.from(atob(res.data), c => c.charCodeAt(0))], { type: 'application/pdf' });
                    const url = URL.createObjectURL(blob);
                    setTablePreviewDrawer({ open: true, url });
                  }
                } catch (err: any) {
                  openNotification({ type: "error", title: "Failed", message: err.message });
                } finally {
                  setIsDownloadingData(false);
                }
              }}
            >
              PRINT WORK SHEET
            </Button>

            <HStack bg="gray.100" p={1} borderRadius="xl" ml={2}>
              <IconButton
                size="sm"
                variant={isTableView === "card" ? "solid" : "ghost"}
                colorScheme={isTableView === "card" ? "blue" : "gray"}
                icon={<FiGrid />}
                onClick={() => setIsTableView("card")}
                aria-label="Grid View"
              />
              <IconButton
                size="sm"
                variant={isTableView === "table" ? "solid" : "ghost"}
                colorScheme={isTableView === "table" ? "blue" : "gray"}
                icon={<FiList />}
                onClick={() => setIsTableView("table")}
                aria-label="List View"
              />
            </HStack>

            <Button
              size="sm"
              variant="solid"
              colorScheme="blue"
              borderRadius="xl"
              fontSize="11px"
              fontWeight="bold"
              px={4}
              ml={2}
              shadow="sm"
              onClick={() => {
                setSearchTooth("");
                setSittingNoSearch([]);
                setStatusFilter("all");
                setSelectedDateFilter(null);
              }}
            >
              RESET FILTERS
            </Button>
          </HStack>
        </VStack>
      )}

      <VStack align="stretch" spacing={4}>
        {workDone.loading ? (
          isTableView === "table" ? (
            <TableSkeleton rows={5} columns={6} />
          ) : (
            <CardListSkeleton count={4} />
          )
        ) : displayedRecords.length === 0 ? (
          <VStack py={14} bg={cardBg} borderRadius="2xl" border="1px dashed" borderColor={borderSubtle}>
            <Icon as={FiActivity} fontSize="40px" color="gray.300" />
            <Text fontWeight="bold" color={textFaint} fontSize="14px">No clinical history found</Text>
          </VStack>
        ) : isTableView === "table" ? (
          <CustomTable
            data={displayedRecords}
            columns={workDoneTableColumns}
            loading={workDone.loading}
            actions={{
              pagination: {
                show: workDone?.totalPages > 1,
                onClick: (page: number) => {
                  setCurrentPage(page);
                  const params: any = {
                    patientId: patientDetails?._id,
                    treatmentId: treatmentId,
                    page
                  };
                  if (selectedDateFilter) {
                    params.fromDate = `${selectedDateFilter}T00:00:00.000Z`;
                    params.toDate = `${selectedDateFilter}T23:59:59.999Z`;
                  }
                  if (debouncedSearchTooth) params.search = debouncedSearchTooth;
                  if (debouncedSittingNoSearch && debouncedSittingNoSearch.length > 0) {
                    params.sittingNo = debouncedSittingNoSearch.map((s: any) => s.value || s).join(',');
                  }
                  if (statusFilter !== "all") params.status = statusFilter;
                  getWorkDone(params);
                },
                currentPage,
                totalPages: workDone?.totalPages,
              }
            }}
          />
        ) : (
          <VStack align="stretch" spacing={4}>
            {displayedRecords.map((record: any) => {
              if (isMobile) {
                const toothDisplay = (() => {
                  const t = record.tooth || record.treatment?.tooth;
                  return (!t || t === "General") ? "GEN" : t;
                })();
                const { line1, line2 } = getToothNameParts(
                  record.tooth || record.treatment?.tooth,
                  record.position || record.treatment?.position,
                  record.side || record.treatment?.side
                );
                const displayLine1 = line1 === "GENERAL GENERAL" ? "GENERAL" : line1;

                return (
                  <Box
                    key={record._id}
                    bg={cardBg}
                    p={3.5}
                    borderRadius="22px"
                    border="1px solid"
                    borderColor={borderSubtle}
                    shadow="sm"
                    mb={2}
                  >
                    {/* Row 1: Header - Date, Sitting badge, Status Badge */}
                    <Flex justify="space-between" align="center" mb={2.5}>
                      <HStack spacing={1.5} bg="blue.50" px={2.5} py={1} borderRadius="full">
                        <Icon as={FiClock} fontSize="11px" color="blue.500" />
                        <Text fontSize="11px" fontWeight="800" color="blue.700">
                          {formatDate(record.createdAt)}
                        </Text>
                      </HStack>

                      <HStack spacing={1.5}>
                        {record.sittingNo && (
                          <Badge colorScheme="purple" variant="solid" borderRadius="full" px={2} py={0.5} fontSize="10px" fontWeight="800">
                            SIT {record.sittingNo}
                          </Badge>
                        )}
                        <Menu>
                          <MenuButton
                            as={Badge}
                            cursor="pointer"
                            colorScheme={getStatusColor(record.status)}
                            px={2.5}
                            py={1}
                            borderRadius="full"
                            fontSize="10px"
                            fontWeight="800"
                            variant="solid"
                            display="inline-flex"
                            alignItems="center"
                            disabled={!stores.auth.hasPermission('workdone', 'edit')}
                          >
                            <HStack spacing={1}>
                              <Text>{String(record.status || "complete").toUpperCase()}</Text>
                              {stores.auth.hasPermission('workdone', 'edit') && <Icon as={FiChevronDown} />}
                            </HStack>
                          </MenuButton>
                          {stores.auth.hasPermission('workdone', 'edit') && (
                            <MenuList p={1} borderRadius="xl" shadow="xl" border="none">
                              {[
                                { value: "complete", label: "COMPLETE" },
                                { value: "pending", label: "PENDING" },
                                { value: "incomplete", label: "INCOMPLETE" }
                              ].map((s) => (
                                <MenuItem
                                  key={s.value}
                                  onClick={() => handleStatusChange(record, s.value)}
                                  fontSize="11px"
                                  fontWeight="800"
                                  borderRadius="lg"
                                  color={getStatusColor(s.value) + ".600"}
                                >
                                  Mark as {s.label}
                                </MenuItem>
                              ))}
                            </MenuList>
                          )}
                        </Menu>
                      </HStack>
                    </Flex>

                    {/* Doctor Row */}
                    <HStack spacing={1.5} mb={2.5} px={1}>
                      <Icon as={FiUser} fontSize="13px" color="blue.500" />
                      <Text fontSize="12px" fontWeight="800" color={textSecondary} noOfLines={1}>
                        Treating: Dr. {record.doctor?.name || "N/A"}
                      </Text>
                      {record.examiningDoctor && (
                        <Text fontSize="10px" fontWeight="600" color={textFaint} noOfLines={1}>
                          (Exam: Dr. {record.examiningDoctor?.name})
                        </Text>
                      )}
                    </HStack>

                    {/* Row 2: Sitting Assigner (if not complete) */}
                    {record.status !== "complete" && (
                      <Flex
                        bg="purple.50"
                        p={2}
                        borderRadius="14px"
                        border="1px solid"
                        borderColor="purple.100"
                        align="center"
                        justify="space-between"
                        mb={3}
                      >
                        <Text fontSize="11px" fontWeight="800" color="purple.700">
                          Assign Sitting:
                        </Text>
                        <SittingAssigner dt={record} onSave={fetchRecords} />
                      </Flex>
                    )}

                    {/* Tooth & Procedure Title Header */}
                    <HStack spacing={2} align="center" mb={2} wrap="wrap">
                      {(record.tooth !== undefined || record.treatment?.tooth !== undefined) && (
                        <HStack
                          spacing={1.5}
                          bg="blue.50"
                          border="1px solid"
                          borderColor="blue.200"
                          borderRadius="full"
                          px={2.5}
                          py={0.8}
                        >
                          <Text fontSize="13px" fontWeight="900" color="blue.800" lineHeight="1">
                            Tooth #{toothDisplay}
                          </Text>
                          <Text fontSize="10px" fontWeight="800" color="blue.600" textTransform="uppercase">
                            • {displayLine1} {line2 ? `(${line2})` : ""}
                          </Text>
                        </HStack>
                      )}

                      {(record.generalTitle || record.treatment?.generalTitle) && (
                        <Badge colorScheme="teal" variant="subtle" px={2.5} py={0.8} borderRadius="full" fontSize="9.5px" fontWeight="800">
                          {record.generalTitle || record.treatment?.generalTitle}
                        </Badge>
                      )}
                    </HStack>

                    {/* Work Done Advice Note (Full Width & Clean) */}
                    {(record.workDoneNote || record.toothNote) ? (
                      <Box bg={blueNoteBg} p={2.5} borderRadius="12px" borderLeft="3.5px solid" borderColor="blue.500" mb={2}>
                        <Text fontSize="9px" fontWeight="900" color="blue.400" textTransform="uppercase" letterSpacing="0.4px" mb={0.5}>
                          Work Done Advice
                        </Text>
                        <Text fontSize="12.5px" fontWeight="700" color={blueNoteText} lineHeight="1.4">
                          {record.workDoneNote || record.toothNote}
                        </Text>
                      </Box>
                    ) : null}

                    {record.treatmentCode && (
                      <Text fontSize="10.5px" fontWeight="700" color={textFaint} mb={2} px={1}>
                        Code: {record.treatmentCode}
                      </Text>
                    )}

                    {/* Row 4: Financials Bento */}
                    <SimpleGrid columns={3} gap={2} p={2} bg={subtleBg} borderRadius="14px" mb={3}>
                      <VStack align="center" spacing={0}>
                        <Text fontSize="8px" fontWeight="800" color={textFaint} textTransform="uppercase">AMOUNT</Text>
                        <Text fontSize="13px" fontWeight="800" color="blue.400">₹{record.amount?.toLocaleString()}</Text>
                      </VStack>
                      <VStack align="center" spacing={0}>
                        <Text fontSize="8px" fontWeight="800" color={textFaint} textTransform="uppercase">DISCOUNT</Text>
                        <Text fontSize="13px" fontWeight="800" color="red.400">₹{record.discount?.toLocaleString()}</Text>
                      </VStack>
                      <VStack align="center" spacing={0}>
                        <Text fontSize="8px" fontWeight="800" color="green.400" textTransform="uppercase">NET TOTAL</Text>
                        <Text fontSize="14px" fontWeight="900" color="green.400">₹{(record.amount - record.discount)?.toLocaleString()}</Text>
                      </VStack>
                    </SimpleGrid>

                    {/* Row 5: Action Buttons */}
                    <Flex justify="space-between" align="center" pt={1} borderTop="1px solid" borderColor={borderLight}>
                      {record.treatment && stores.auth.hasPermission('workdone', 'view') ? (
                        <Button
                          size="xs"
                          variant="solid"
                          colorScheme="blue"
                          leftIcon={<FiEye />}
                          onClick={() => setOpenView({ open: true, data: record })}
                          borderRadius="full"
                          fontSize="10px"
                          fontWeight="800"
                          px={3}
                          h="28px"
                        >
                          DETAILS
                        </Button>
                      ) : <Box />}

                      <HStack spacing={1}>
                        <Button
                          size="xs"
                          variant="ghost"
                          colorScheme="gray"
                          onClick={() => setOpenPrintModal({
                            open: true,
                            id: record._id,
                            patientId: patientDetails?._id,
                            date: getLocalDateString(record.createdAt)
                          })}
                          borderRadius="full"
                          px={2}
                          h="28px"
                        >
                          <HStack spacing={1}>
                            <FiPrinter />
                            <Text fontSize="10px" fontWeight="bold">Rx</Text>
                          </HStack>
                        </Button>

                        {stores.auth.hasPermission('workdone', 'edit') && (
                          <IconButton
                            size="xs"
                            variant="ghost"
                            colorScheme="blue"
                            icon={<FiEdit />}
                            aria-label="Edit"
                            onClick={() => setOpenEditWorkDone({ open: true, data: record })}
                            borderRadius="full"
                          />
                        )}

                        {stores.auth.hasPermission('workdone', 'delete') && (
                          <IconButton
                            size="xs"
                            variant="ghost"
                            colorScheme="red"
                            icon={<FiTrash2 />}
                            aria-label="Delete"
                            onClick={() => setDeleteModal({ open: true, id: record._id })}
                            borderRadius="full"
                          />
                        )}
                      </HStack>
                    </Flex>
                  </Box>
                );
              }

              return (
                <Box
                  key={record._id}
                  bg={cardBg}
                  p={6}
                  borderRadius="2xl"
                  border="2px solid"
                  borderColor={borderLight}
                  shadow="sm"
                  transition="all 0.2s"
                  _hover={{ shadow: "lg", borderColor: "blue.300" }}
                >
                  {/* Header: Date & Doctor */}
                  <HStack justify="space-between" mb={4}>
                    <HStack spacing={3}>
                      <HStack spacing={1.5} bg="blue.50" px={3.5} py={1.5} borderRadius="full">
                        <Icon as={FiClock} fontSize="12px" color="blue.500" />
                        <Text fontSize="12px" fontWeight="1000" color="blue.700">
                          {formatDate(record.createdAt)}
                        </Text>
                      </HStack>
                      <HStack spacing={1.5} pl={2}>
                        <Icon as={FiUser} fontSize="14px" color="blue.400" />
                        <VStack align="start" spacing={0}>
                          <Text fontSize="12px" fontWeight="900" color={textSecondary} lineHeight="1.2">
                            Treating: Dr. {record.doctor?.name || "N/A"}
                          </Text>
                          {record.examiningDoctor && (
                            <Text fontSize="10px" fontWeight="800" color={textFaint} mt={0.5}>
                              Examined: Dr. {record.examiningDoctor?.name}
                            </Text>
                          )}
                        </VStack>
                      </HStack>
                      {record.sittingNo && (
                        <Text fontSize="12px" fontWeight="900" color="purple.600" bg="purple.50" px={2} py={1} borderRadius="md" border="1px solid" borderColor="purple.200" ml={2}>
                          SITTING {record.sittingNo}
                        </Text>
                      )}
                    </HStack>

                    <HStack spacing={3}>
                      {/* View Treatment Action */}
                      {record.treatment && stores.auth.hasPermission('workdone', 'view') && (
                        <Button
                          size="xs"
                          variant="solid"
                          colorScheme="blue"
                          leftIcon={<FiEye />}
                          onClick={() => setOpenView({ open: true, data: record })}
                          borderRadius="full"
                          fontSize="10px"
                          fontWeight="1000"
                          px={3.5}
                          h="28px"
                          shadow="sm"
                        >
                          VIEW WORK DETAILS
                        </Button>
                      )}

                      {record.status !== "complete" && (
                        <Box bg={cardBg} px={2} py={1} borderRadius="lg" border="1px solid" borderColor={borderSubtle} display="flex" alignItems="center">
                          <Text fontSize="10px" fontWeight="bold" color={textFaint} mr={2}>SITTING:</Text>
                          <SittingAssigner dt={record} onSave={fetchRecords} />
                        </Box>
                      )}

                      {/* Status Menu */}
                      <Menu>
                        <MenuButton
                          as={Badge}
                          cursor="pointer"
                          colorScheme={getStatusColor(record.status)}
                          px={3.5} py={1.5}
                          borderRadius="lg"
                          fontSize="10px"
                          fontWeight="1000"
                          variant="solid"
                          _hover={{ opacity: 0.9 }}
                          h="28px"
                          display="inline-flex"
                          alignItems="center"
                          disabled={!stores.auth.hasPermission('workdone', 'edit')}
                        >
                          <HStack spacing={1}>
                            <Text>{String(record.status || "complete").toUpperCase()}</Text>
                            {stores.auth.hasPermission('workdone', 'edit') && <Icon as={FiChevronDown} />}
                          </HStack>
                        </MenuButton>
                        {stores.auth.hasPermission('workdone', 'edit') && (
                          <MenuList p={1} borderRadius="xl" shadow="xl" border="none">
                            {[
                              { value: "complete", label: "COMPLETE" },
                              { value: "pending", label: "PENDING" },
                              { value: "incomplete", label: "INCOMPLETE" }
                            ].map((s) => (
                              <MenuItem
                                key={s.value}
                                onClick={() => handleStatusChange(record, s.value)}
                                fontSize="11px"
                                fontWeight="1000"
                                borderRadius="lg"
                                color={getStatusColor(s.value) + ".600"}
                              >
                                Mark as {s.label}
                              </MenuItem>
                            ))}
                          </MenuList>
                        )}
                      </Menu>

                      {/* Print Action */}
                      <Button
                        size="xs"
                        variant="ghost"
                        colorScheme="gray"
                        onClick={() => setOpenPrintModal({
                          open: true,
                          id: record._id,
                          patientId: patientDetails?._id,
                          date: getLocalDateString(record.createdAt)
                        })}
                        borderRadius="full"
                        px={3}
                        h="28px"
                      >
                        <HStack spacing={1.5}>
                          <FiPrinter />
                          <img src="/rx-tooth.jpeg" alt="Rx" style={{ width: "14px", height: "14px", borderRadius: "2px" }} />
                          <Text fontSize="10px" fontWeight="bold">Prescription</Text>
                        </HStack>
                      </Button>

                      {/* Edit Action */}
                      {stores.auth.hasPermission('workdone', 'edit') && (
                        <IconButton
                          size="sm"
                          variant="ghost"
                          colorScheme="blue"
                          icon={<FiEdit />}
                          aria-label="Edit"
                          onClick={() => setOpenEditWorkDone({ open: true, data: record })}
                          borderRadius="full"
                        />
                      )}

                      {/* Delete Action */}
                      {stores.auth.hasPermission('workdone', 'delete') && (
                        <IconButton
                          size="sm"
                          variant="ghost"
                          colorScheme="red"
                          icon={<FiTrash2 />}
                          aria-label="Delete"
                          onClick={() => setDeleteModal({ open: true, id: record._id })}
                          borderRadius="full"
                        />
                      )}
                    </HStack>
                  </HStack>

                  <Divider mb={4} borderColor="gray.200" borderWidth="1.5px" />

                  {/* Content: Tooth Info & Note on the Same Line */}
                  <HStack spacing={4} w="full" align="stretch">
                    {(record.tooth !== undefined || record.treatment?.tooth !== undefined) && (
                      <VStack align="center" spacing={2} minW="120px">
                        <VStack
                          align="center"
                          justify="center"
                          bg="blue.50"
                          border="2px solid"
                          borderColor="blue.300"
                          borderRadius="2xl"
                          p={4}
                          w="full"
                          shadow="sm"
                          transition="all 0.2s"
                          _hover={{ bg: "blue.100", borderColor: "blue.400" }}
                        >
                          <Text fontSize="34px" fontWeight="1000" color="blue.800" lineHeight="1" my={2}>
                            {(() => {
                              const t = record.tooth || record.treatment?.tooth;
                              return (!t || t === "General") ? "GEN" : t;
                            })()}
                          </Text>
                          {(() => {
                            const { line1, line2 } = getToothNameParts(
                              record.tooth || record.treatment?.tooth,
                              record.position || record.treatment?.position,
                              record.side || record.treatment?.side
                            );
                            const displayLine1 = line1 === "GENERAL GENERAL" ? "GENERAL" : line1;
                            return (
                              <>
                                <Text fontSize="9px" fontWeight="1000" color="blue.500" letterSpacing="0.08em" mb={1} textAlign="center">
                                  {displayLine1}
                                </Text>
                                {line2 && (
                                  <Text fontSize="9px" fontWeight="1000" color="gray.600" textTransform="uppercase" textAlign="center" letterSpacing="0.02em">
                                    {line2}
                                  </Text>
                                )}
                              </>
                            );
                          })()}
                        </VStack>

                        {(record.generalTitle || record.treatment?.generalTitle) && (
                          <Box bg="blue.600" borderRadius="md" px={3} py={1.5} w="full" textAlign="center" shadow="sm">
                            <Text fontSize="11px" fontWeight="900" color="white" noOfLines={2} textTransform="uppercase" letterSpacing="0.05em">
                              {record.generalTitle || record.treatment?.generalTitle}
                            </Text>
                          </Box>
                        )}
                      </VStack>
                    )}

                    {(record.workDoneNote || record.toothNote) && (
                      <Box bg="blue.50" p={4} borderRadius="2xl" flex={1} borderLeft="5px solid" borderColor="blue.500" shadow="sm">
                        <HStack spacing={2} mb={2}>
                          <Icon as={FiFileText} fontSize="14px" color="blue.500" />
                          <Text fontSize="12px" fontWeight="1000" color="blue.600" letterSpacing="0.08em">WORK DONE ADVICE</Text>
                        </HStack>
                        <Text fontSize="15px" fontWeight="800" color="gray.800" lineHeight="1.6">
                          {record.workDoneNote || record.toothNote}
                        </Text>
                      </Box>
                    )}
                  </HStack>

                  {/* Footer: Billing Summary */}
                  <SimpleGrid columns={3} gap={4} mt={6} pt={4} borderTop="1.5px dashed" borderColor="gray.200">
                    <VStack align="start" spacing={1} p={2.5} bg="blue.50" borderRadius="xl" border="1px solid" borderColor="blue.100">
                      <Text fontSize="9px" fontWeight="1000" color="blue.500" letterSpacing="0.08em">AMOUNT</Text>
                      <Text fontSize="18px" fontWeight="1000" color="blue.700">₹{record.amount?.toLocaleString()}</Text>
                    </VStack>
                    <VStack align="start" spacing={1} p={2.5} bg="red.50" borderRadius="xl" border="1px solid" borderColor="red.100">
                      <Text fontSize="9px" fontWeight="1000" color="red.500" letterSpacing="0.08em">DISCOUNT</Text>
                      <Text fontSize="18px" fontWeight="1000" color="red.600">₹{record.discount?.toLocaleString()}</Text>
                    </VStack>
                    <VStack align="start" spacing={1} p={2.5} bg="green.50" borderRadius="xl" border="1px solid" borderColor="green.100">
                      <Text fontSize="9px" fontWeight="1000" color="green.600" letterSpacing="0.08em">NET TOTAL</Text>
                      <Text fontSize="20px" fontWeight="1000" color="green.700">₹{(record.amount - record.discount)?.toLocaleString()}</Text>
                    </VStack>
                  </SimpleGrid>

                  {/* Procedure at the very bottom, after financials */}
                  <Box mt={4} p={4} bg="gray.50" borderRadius="xl" border="1px solid" borderColor="gray.100">
                    <HStack spacing={2} mb={1}>
                      <Icon as={FiActivity} color="blue.500" fontSize="13px" />
                      <Text fontSize="10px" fontWeight="1000" color="gray.700" letterSpacing="0.08em">TREATMENT CODE</Text>
                    </HStack>
                    <Text fontSize="14px" fontWeight="800" color="gray.800" pl={5}>
                      {record.treatmentCode || "General Procedure"}
                    </Text>
                  </Box>
                </Box>
              );
            })}

            {workDone?.totalPages > 1 && (
              <Flex justify="center" pt={4}>
                <Pagination
                  currentPage={currentPage}
                  onPageChange={(page: number) => {
                    setCurrentPage(page);
                    const params: any = {
                      patientId: patientDetails?._id,
                      treatmentId: treatmentId,
                      page
                    };
                    if (selectedDateFilter) {
                      params.fromDate = `${selectedDateFilter}T00:00:00.000Z`;
                      params.toDate = `${selectedDateFilter}T23:59:59.999Z`;
                    }
                    if (debouncedSearchTooth) params.search = debouncedSearchTooth;
                    if (statusFilter !== "all") params.status = statusFilter;
                    getWorkDone(params);
                  }}
                  totalPages={workDone?.totalPages}
                />
              </Flex>
            )}
          </VStack>
        )}
      </VStack>

      {/* Treatment Detail Drawer */}
      <CustomDrawer
        open={openView.open}
        close={() => setOpenView({ open: false, data: null })}
        title={openView.data?.workDoneNote !== undefined || openView.data?.amount !== undefined ? "Work Done Details" : "Full Treatment Details"}
        width="75vw"
      >
        <TreatmentDetailsView data={openView.data} />
      </CustomDrawer>

      {/* Delete Confirmation Modal */}
      {/* Delete Confirmation Modal */}
      <Modal isOpen={deleteModal.open} onClose={() => setDeleteModal({ open: false, id: "" })} isCentered size="sm">
        <ModalOverlay bg="blackAlpha.300" backdropFilter="blur(5px)" />
        <ModalContent borderRadius="3xl" p={2}>
          <ModalHeader fontSize="16px" fontWeight="1000">Delete Record?</ModalHeader>
          <ModalCloseButton mt={2} />
          <ModalBody>
            <Text fontSize="13px" color="gray.600">
              Are you sure you want to delete this work done record? This action cannot be undone.
            </Text>
          </ModalBody>
          <ModalFooter>
            <Button
              variant="ghost"
              mr={3}
              onClick={() => setDeleteModal({ open: false, id: "" })}
              borderRadius="xl"
              fontSize="12px"
              fontWeight="1000"
            >
              CANCEL
            </Button>
            <Button
              colorScheme="red"
              onClick={handleDelete}
              borderRadius="xl"
              fontSize="12px"
              fontWeight="1000"
              shadow="lg"
              isLoading={isDeleting}
            >
              CONFIRM DELETE
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Edit Record Drawer */}
      <CustomDrawer
        open={openEditWorkDone.open}
        close={() => setOpenEditWorkDone({ open: false, data: null })}
        title="Edit Work Done"
        width="70vw"
      >
        <Box p={4}>
          <WorkDoneForm
            patientDetails={patientDetails}
            editData={openEditWorkDone.data}
            treatmentDetails={openEditWorkDone.data?.treatment}
            onSuccess={() => {
              setOpenEditWorkDone({ open: false, data: null });
              fetchRecords();
            }}
          />
        </Box>
      </CustomDrawer>

      <PrescriptionPrintDrawer
        isOpen={openPrintModal.open}
        onClose={() => setOpenPrintModal({ open: false, id: "", patientId: "", date: "" })}
        workDoneId={openPrintModal.id}
        patientId={openPrintModal.patientId}
        date={openPrintModal.date}
        onOpenFilteredReport={() => setOpenFilteredReportModal({ open: true })}
      />

      {openDailyReportModal.open && (
        <DailyPrescriptionDrawer
          isOpen={openDailyReportModal.open}
          onClose={() => setOpenDailyReportModal({ open: false })}
          patientId={patientDetails?._id}
          date={selectedDateFilter || getLocalDateString()}
          mode="daily"
        />
      )}

      {/* Filtered Report Modal */}
      {openFilteredReportModal.open && (
        <FilteredWorkDoneModal
          isOpen={openFilteredReportModal.open}
          onClose={() => setOpenFilteredReportModal({ open: false })}
          patientId={patientDetails?._id}
          treatmentId={treatmentId}
        />
      )}

      {/* Table Data Preview Drawer */}
      <CustomDrawer
        open={tablePreviewDrawer.open}
        close={() => {
          if (tablePreviewDrawer.url) URL.revokeObjectURL(tablePreviewDrawer.url);
          setTablePreviewDrawer({ open: false, url: "" });
        }}
        title="Table Data Preview"
        width="60vw"
        extraActions={
          <Button
            size="sm"
            colorScheme="teal"
            bg="whiteAlpha.300"
            _hover={{ bg: "whiteAlpha.400" }}
            color="white"
            leftIcon={<FiDownload />}
            borderRadius="xl"
            fontWeight="800"
            onClick={async () => {
              try {
                await downloadBlobOrBase64({
                  url: tablePreviewDrawer.url,
                  fileName: `WorkDone_Table_${patientDetails?.name || 'Report'}.pdf`,
                  mimeType: "application/pdf",
                  openAfterSave: true,
                });
                openNotification({ type: "success", title: "PDF Saved", message: "Table report saved to Downloads." });
              } catch (err: any) {
                openNotification({ type: "error", title: "Download Failed", message: err?.message || "Unable to save PDF" });
              }
            }}
          >
            Download PDF
          </Button>
        }
      >
        <Box minH="85vh" p={{ base: 2, md: 4 }} display="flex" flexDirection="column">
          <Flex
            justify="space-between"
            align="center"
            mb={3}
            p={2.5}
            bg="blue.50"
            borderRadius="xl"
            border="1px solid"
            borderColor="blue.100"
            wrap="wrap"
            gap={2}
          >
            <HStack spacing={2}>
              <Box p={1.5} bg="blue.500" color="white" borderRadius="lg">
                <Icon as={FiFileText} fontSize="14px" />
              </Box>
              <Box>
                <Text fontSize="12px" fontWeight="800" color="blue.900">
                  Ready to Download & Print
                </Text>
                <Text fontSize="10px" fontWeight="600" color="blue.600">
                  High-resolution vector PDF generated
                </Text>
              </Box>
            </HStack>
            <HStack spacing={2}>
              <Button
                colorScheme="blue"
                size="xs"
                variant="outline"
                borderRadius="lg"
                onClick={async () => {
                  if (tablePreviewDrawer.url) {
                    await openFileExternally({
                      url: tablePreviewDrawer.url,
                      fileName: `WorkDone_Table_${patientDetails?.name || 'Report'}.pdf`,
                      mimeType: "application/pdf",
                    });
                  }
                }}
              >
                Open Fullscreen
              </Button>
              <Button
                colorScheme="blue"
                size="xs"
                leftIcon={<FiDownload />}
                borderRadius="lg"
                onClick={async () => {
                  try {
                    await downloadBlobOrBase64({
                      url: tablePreviewDrawer.url,
                      fileName: `WorkDone_Table_${patientDetails?.name || 'Report'}.pdf`,
                      mimeType: "application/pdf",
                      openAfterSave: true,
                    });
                    openNotification({ type: "success", title: "PDF Saved", message: "Table report saved to Downloads." });
                  } catch (err: any) {
                    openNotification({ type: "error", title: "Download Failed", message: err?.message || "Unable to save PDF" });
                  }
                }}
              >
                Download PDF
              </Button>
            </HStack>
          </Flex>
          <Box flex={1} height={{ base: "calc(100dvh - 170px)", md: "calc(100vh - 160px)" }} bg="gray.100" borderRadius="xl" overflow="hidden" border="1px solid" borderColor="gray.200">
            <PdfPreviewFrame url={tablePreviewDrawer.url} title="Table Preview" />
          </Box>
        </Box>
      </CustomDrawer>

      {openAccountDetails.open && (
        <CustomDrawer
          open={openAccountDetails.open}
          close={() => setOpenAccountDetails({ open: false })}
          title={`Accountability Management: ${patientDetails?.name}`}
          width="92vw"
        >
          <PatientAccountHistory patientDetails={patientDetails} />
        </CustomDrawer>
      )}

      <Modal isOpen={isCountModalOpen} onClose={() => setIsCountModalOpen(false)} isCentered size="md">
        <ModalOverlay backdropFilter="blur(8px)" bg="blackAlpha.600" />
        <ModalContent
          borderRadius={{ base: "24px", md: "3xl" }}
          mx={{ base: 3, md: "auto" }}
          overflow="hidden"
          boxShadow="2xl"
        >
          <Box bgGradient="linear(135deg, #091E42 0%, var(--chakra-colors-custom-dark-primary, #0C4A6E) 50%, var(--chakra-colors-custom-light-primary, #0D9488) 100%)" color="white" px={5} py={4}>
            <HStack justify="space-between" align="center">
              <HStack spacing={3}>
                <Box p={2.5} bg="whiteAlpha.200" borderRadius="xl" backdropFilter="blur(4px)">
                  <Icon as={FiActivity} fontSize="18px" color="teal.200" />
                </Box>
                <Box>
                  <HStack spacing={2}>
                    <Text fontSize="9px" fontWeight="900" color="teal.200" textTransform="uppercase" letterSpacing="0.1em">
                      Activity Insights
                    </Text>
                    <Badge colorScheme="teal" variant="solid" fontSize="8px" px={1.5} borderRadius="full">
                      Live
                    </Badge>
                  </HStack>
                  <Heading size="sm" fontWeight="900" color="white">
                    Work Done Activity Summary
                  </Heading>
                </Box>
              </HStack>
              <ModalCloseButton position="static" color="white" _hover={{ bg: "whiteAlpha.200" }} />
            </HStack>
          </Box>

          <Box p={4} bg="gray.50" borderBottom="1px solid" borderColor="gray.150">
            {backendCounts.length > 0 && (
              <Grid templateColumns="repeat(2, 1fr)" gap={2.5} mb={3}>
                <Box
                  bg="white"
                  p={3}
                  borderRadius="16px"
                  border="1px solid"
                  borderColor="blue.100"
                  shadow="xs"
                >
                  <HStack justify="space-between" align="center" mb={1}>
                    <Text fontSize="9px" fontWeight="900" color="blue.600" textTransform="uppercase">
                      Total Visits
                    </Text>
                    <Icon as={FiCalendar} color="blue.400" fontSize="12px" />
                  </HStack>
                  <Text fontSize="20px" fontWeight="900" color="blue.900" lineHeight="1">
                    {totalSummaryStats.totalVisits}
                  </Text>
                  <Text fontSize="8px" fontWeight="700" color="gray.400" mt={1}>Clinic Sessions</Text>
                </Box>
                <Box
                  bg="white"
                  p={3}
                  borderRadius="16px"
                  border="1px solid"
                  borderColor="teal.100"
                  shadow="xs"
                >
                  <HStack justify="space-between" align="center" mb={1}>
                    <Text fontSize="9px" fontWeight="900" color="teal.600" textTransform="uppercase">
                      Total Procedures
                    </Text>
                    <Icon as={FiBarChart2} color="teal.400" fontSize="12px" />
                  </HStack>
                  <Text fontSize="20px" fontWeight="900" color="teal.900" lineHeight="1">
                    {totalSummaryStats.totalTreatments}
                  </Text>
                  <Text fontSize="8px" fontWeight="700" color="gray.400" mt={1}>Work Done Records</Text>
                </Box>
              </Grid>
            )}

            <HStack
              bg="white"
              px={3}
              py={1.5}
              borderRadius="14px"
              border="1px solid"
              borderColor="gray.250"
              shadow="xs"
            >
              <Icon as={FiSearch} color="gray.400" fontSize="13px" />
              <Input
                placeholder="Filter by session date or year..."
                variant="unstyled"
                fontSize="12px"
                fontWeight="600"
                value={countSearch}
                onChange={(e) => setCountSearch(e.target.value)}
              />
            </HStack>
          </Box>

          <ModalBody px={4} py={3} maxH="380px" overflowY="auto" bg="white">
            {filteredCounts.length > 0 ? (
              <VStack align="stretch" spacing={2.5}>
                {filteredCounts.map((item, idx) => (
                  <HStack
                    key={idx}
                    p={3}
                    bg="gray.50"
                    borderRadius="16px"
                    justify="space-between"
                    border="1px solid"
                    borderColor="gray.150"
                    _hover={{ borderColor: "blue.300", bg: "blue.50", cursor: "pointer", transform: "translateY(-1px)", shadow: "xs" }}
                    transition="all 0.15s ease"
                    onClick={() => {
                      setSelectedDateFilter(item.date);
                      setIsCountModalOpen(false);
                    }}
                  >
                    <HStack spacing={3}>
                      <Box p={2} bg="white" borderRadius="12px" shadow="xs" border="1px solid" borderColor="gray.100">
                        <Icon as={FiCalendar} color="blue.500" fontSize="16px" />
                      </Box>
                      <VStack align="start" spacing={0}>
                        <Text fontSize="13px" fontWeight="800" color="gray.800">
                          {new Date(item.date).toLocaleDateString('en-IN', { dateStyle: 'long' })}
                        </Text>
                        <Text fontSize="9px" fontWeight="700" color="blue.600">
                          Tap to view {item.count} {item.count === 1 ? 'treatment' : 'treatments'}
                        </Text>
                      </VStack>
                    </HStack>
                    <Badge
                      colorScheme="blue"
                      variant="solid"
                      borderRadius="full"
                      px={2.5}
                      py={1}
                      fontSize="11px"
                      fontWeight="900"
                    >
                      {item.count} {item.count === 1 ? 'entry' : 'entries'}
                    </Badge>
                  </HStack>
                ))}
              </VStack>
            ) : (
              <VStack py={8} spacing={3} opacity={0.6}>
                <Icon as={FiActivity} fontSize="36px" color="gray.400" />
                <Text fontWeight="800" fontSize="13px" color="gray.600">
                  {countSearch ? "No matching dates found" : "No activity records found"}
                </Text>
              </VStack>
            )}
          </ModalBody>

          <ModalFooter bg="gray.50" borderTop="1px solid" borderColor="gray.100" p={3}>
            <Button
              w="full"
              size="sm"
              borderRadius="12px"
              variant="outline"
              colorScheme="gray"
              fontWeight="800"
              onClick={() => setIsCountModalOpen(false)}
            >
              Close Summary
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={completePlanModal} onClose={() => !isCompletingPlan && setCompletePlanModal(false)} isCentered size="sm">
        <ModalOverlay backdropFilter="blur(5px)" bg="blackAlpha.400" />
        <ModalContent borderRadius="3xl" overflow="hidden" boxShadow="2xl">
          <ModalBody p={8} textAlign="center">
            <VStack spacing={5}>
              <Box
                w="70px"
                h="70px"
                borderRadius="full"
                bg="green.50"
                color="green.500"
                display="flex"
                alignItems="center"
                justifyContent="center"
              >
                <Icon as={FiCheckCircle} boxSize={8} />
              </Box>

              <Box>
                <Text fontSize="xl" fontWeight="900" color="gray.800" mb={2}>
                  Complete Treatment
                </Text>

                <Text color="gray.500" fontSize="sm" lineHeight="tall">
                  Are you sure you want to mark this Treatment Plan and all its associated Work Done entries as <Text as="span" fontWeight="bold" color="green.600">COMPLETE</Text>?
                </Text>
              </Box>
            </VStack>
          </ModalBody>

          <ModalFooter bg="gray.50" p={5} borderTop="1px solid" borderColor="gray.100">
            <HStack w="full" spacing={3}>
              <Button
                w="full"
                variant="ghost"
                borderRadius="xl"
                onClick={() => setCompletePlanModal(false)}
                isDisabled={isCompletingPlan}
                color="gray.600"
                _hover={{ bg: "gray.200" }}
              >
                Cancel
              </Button>
              <Button
                w="full"
                colorScheme="green"
                borderRadius="xl"
                boxShadow="md"
                onClick={handleCompleteTreatmentPlan}
                isLoading={isCompletingPlan}
                loadingText="Completing..."
                _hover={{ transform: "translateY(-1px)", boxShadow: "lg" }}
                transition="all 0.2s"
              >
                Yes, Complete
              </Button>
            </HStack>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Appointment Drawer */}
      {openAppointment.open && (
        <CustomDrawer
          width="92%"
          title={`Patient Appointments: ${openAppointment.data?.name || "Patient"}`}
          open={openAppointment.open}
          close={() => setOpenAppointment({ open: false, data: null })}
        >
          <AppointmentList
            isPatient={true}
            patientDetails={openAppointment.data}
            defaultOpenCalendar={true}
          />
        </CustomDrawer>
      )}
    </Box>
  );
});

const PrescriptionPrintDrawer = observer(({ isOpen, onClose, workDoneId, patientId, date, onOpenFilteredReport }: any) => {
  const {
    workDoneStore: { downloadWorkDoneReport, generateWorkDoneReportBlob },
    prescriptionStore,
    auth: { openNotification },
  } = stores;

  const [loading, setLoading] = useState(false);
  const [initialPrescriptions, setInitialPrescriptions] = useState<any[]>([]);
  const [fetchingDaily, setFetchingDaily] = useState(false);

  const companyId = prescriptionStore.companyId;

  const types = prescriptionStore.types || [];
  const categories = prescriptionStore.categories || [];
  const basicSalts = prescriptionStore.basicSalts || [];
  const forms = prescriptionStore.forms || [];
  const companyNames = prescriptionStore.companyNames || [];
  const prescriptionsData = prescriptionStore.prescriptionsData || [];
  const suggestionsLoading = prescriptionStore.suggestionsLoading;
  const prescriptionsLoading = prescriptionStore.prescriptionsLoading;

  const [localFormData, setLocalFormData] = useState({
    type: '',
    category: '',
    form: '',
    basicSalt: '',
    brandName: '',
    companyName: '',
    dosage: '',
    details: '',
    doseNo: 0,
    noOfDays: 0,
    description: '',
  });

  const resetLocalForm = () => {
    setLocalFormData({
      type: '',
      category: '',
      form: '',
      basicSalt: '',
      brandName: '',
      companyName: '',
      dosage: '',
      details: '',
      doseNo: 0,
      noOfDays: 0,
      description: '',
    });
  };

  useEffect(() => {
    if (isOpen) {
      console.log("Drawer opened, fetching prescriptions...");
      prescriptionStore.getPrescriptions({ limit: 1000 })
        .then(res => console.log("Fetched prescriptions:", res?.data?.length))
        .catch(err => console.error("Error fetching prescriptions:", err));

      prescriptionStore.getSuggestions()
        .then(res => console.log("Fetched suggestions:", res))
        .catch(err => console.error("Error fetching suggestions:", err));

      if (patientId && date) {
        setFetchingDaily(true);
        prescriptionStore.getDailyPrescription(patientId, date)
          .then((res: any) => {
            if (res?.status === "success" && res.data && res.data.prescriptions && res.data.prescriptions.length > 0) {
              const prescriptions = res.data.prescriptions;
              setInitialPrescriptions(prescriptions);
              const lastItem = prescriptions[prescriptions.length - 1];
              setLocalFormData({
                type: lastItem.type || '',
                category: lastItem.category || '',
                form: lastItem.form || '',
                basicSalt: lastItem.basicSalt || '',
                brandName: lastItem.brandName || '',
                companyName: lastItem.companyName || '',
                dosage: lastItem.dosage || '',
                details: lastItem.details || '',
                doseNo: lastItem.doseNo || 0,
                noOfDays: lastItem.noOfDays || 0,
                description: lastItem.description || '',
              });
            } else {
              setInitialPrescriptions([]);
              resetLocalForm();
            }
          })
          .catch((err: any) => {
            console.error("Error fetching daily prescription:", err);
            setInitialPrescriptions([]);
            resetLocalForm();
          })
          .finally(() => {
            setFetchingDaily(false);
          });
      } else {
        setInitialPrescriptions([]);
        resetLocalForm();
      }
    }
  }, [isOpen, prescriptionStore, patientId, date, companyId]);

  const [previewDrawer, setPreviewDrawer] = useState({ open: false, url: "" });

  const selectStyles = {
    control: (base: any) => ({
      ...base,
      height: '45px',
      borderRadius: '12px',
      borderColor: '#E2E8F0',
      fontSize: '13px',
      boxShadow: 'none',
      '&:hover': {
        borderColor: '#3182ce'
      }
    }),
    option: (base: any, state: any) => ({
      ...base,
      fontSize: '12px',
      backgroundColor: state.isFocused ? '#EBF8FF' : 'white',
      color: state.isFocused ? '#2B6CB0' : '#4A5568',
      cursor: 'pointer'
    })
  };

  return (
    <CustomDrawer
      open={isOpen}
      close={onClose}
      title="Generate Clinical Report"
      width="90vw"
    >
      <Box p={0}>
        <Formik
          enableReinitialize
          initialValues={{
            prescriptions: initialPrescriptions,
            topPadding: 150,
            bottomPadding: 50,
            reportType: "both",
          }}
          onSubmit={async (values) => {
            setLoading(true);
            try {
              await downloadWorkDoneReport(workDoneId, {
                ...values,
                isPreview: false
              });
              openNotification({
                type: "success",
                title: "Report Downloaded",
                message: "PDF has been downloaded successfully.",
              });
            } catch (err: any) {
              openNotification({
                type: "error",
                title: "Download Failed",
                message: err?.message,
              });
            } finally {
              setLoading(false);
            }
          }}
        >
          {({ values, setFieldValue }) => (
            <Form>
              <VStack align="stretch" spacing={0}>
                {/* Scrollable Content Area */}
                <Box p={6} overflowY="auto" maxH="calc(100vh - 120px)">
                  <VStack align="stretch" spacing={6}>

                    {/* Header Context */}
                    <Box bg="blue.50" p={{ base: 3, md: 4 }} borderRadius="2xl" border="1px solid" borderColor="blue.100">
                      <Flex
                        justify="space-between"
                        align={{ base: "stretch", md: "center" }}
                        direction={{ base: "column", md: "row" }}
                        gap={3}
                        mb={1}
                      >
                        <VStack align="start" spacing={0}>
                          <Text fontSize="10px" fontWeight="1000" color="blue.500" letterSpacing="0.1em">DOCUMENT READY</Text>
                          <Text fontSize="14px" fontWeight="900" color="blue.700">Clinical Report Generation</Text>
                        </VStack>
                        <Flex gap={2} flexWrap="wrap">
                          <Button
                            size="sm"
                            colorScheme="purple"
                            variant="solid"
                            leftIcon={<FiDownload />}
                            borderRadius="lg"
                            fontSize="11px"
                            fontWeight="bold"
                            whiteSpace="normal"
                            h="auto"
                            py={2}
                            onClick={onOpenFilteredReport}
                          >
                            PRINT WORK AND PRESCRIPTION
                          </Button>

                          <Button
                            size="sm"
                            colorScheme="blue"
                            variant="solid"
                            borderRadius="lg"
                            isLoading={loading}
                            onClick={async () => {
                              setLoading(true);
                              try {
                                const res: any = await generateWorkDoneReportBlob(workDoneId, {
                                  prescriptions: values.prescriptions,
                                  topPadding: values.topPadding,
                                  bottomPadding: values.bottomPadding,
                                  reportType: values.reportType,
                                });
                                if (res?.url) {
                                  setPreviewDrawer({ open: true, url: res.url });
                                }
                              } catch (err: any) {
                                openNotification({ type: "error", title: "Preview Failed", message: err.message });
                              } finally {
                                setLoading(false);
                              }
                            }}
                          >
                            GENERATE AND SAVE
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            colorScheme="gray"
                            borderRadius="lg"
                            onClick={onClose}
                          >
                            CANCEL
                          </Button>
                        </Flex>
                      </Flex>
                    </Box>

                    {/* Layout Grid: Form and List */}
                    <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={8} alignItems="start">
                      {/* Left Column: Prescription Entry Form Column */}
                      <VStack align="stretch" spacing={6}>
                        <Box p={5} borderRadius="2xl" border="1px solid" borderColor="gray.100" bg="white" shadow="sm">
                          <Text fontSize="11px" fontWeight="1000" color="gray.700" mb={4} letterSpacing="0.1em">SEARCH OR ADD PRESCRIPTION</Text>
                          <VStack spacing={4}>
                            <SimpleGrid columns={2} spacing={3} w="full">
                              <Box>
                                <Text fontSize="10px" fontWeight="900" color="gray.700" mb={1.5}>
                                  TYPE {types.length > 0 ? `(${types.length})` : '(Loading...)'}
                                </Text>
                                <CreatableSelect
                                  isClearable
                                  isLoading={suggestionsLoading}
                                  placeholder="Type..."
                                  options={types.map((t: string) => ({ label: t, value: t }))}
                                  value={localFormData.type ? { label: localFormData.type, value: localFormData.type } : null}
                                  onChange={(val: any) => setLocalFormData({ ...localFormData, type: val?.value || '' })}
                                  styles={selectStyles}
                                />
                              </Box>
                              <Box>
                                <Text fontSize="10px" fontWeight="900" color="gray.700" mb={1.5}>CATEGORY</Text>
                                <CreatableSelect
                                  isClearable
                                  isLoading={suggestionsLoading}
                                  placeholder="Cat..."
                                  options={categories.map((c: string) => ({ label: c, value: c }))}
                                  value={localFormData.category ? { label: localFormData.category, value: localFormData.category } : null}
                                  onChange={(val: any) => setLocalFormData({ ...localFormData, category: val?.value || '' })}
                                  styles={selectStyles}
                                />
                              </Box>
                            </SimpleGrid>

                            <Box w="full">
                              <Text fontSize="10px" fontWeight="900" color="gray.700" mb={1.5}>BRAND NAME</Text>
                              <CreatableSelect
                                isClearable
                                isLoading={prescriptionsLoading}
                                placeholder="Start typing brand name to pick from Master..."
                                options={prescriptionsData
                                  .filter((p: any) => !localFormData.type || p.type === localFormData.type)
                                  .filter((p: any) => !localFormData.category || p.category === localFormData.category)
                                  .map((p: any) => ({
                                    label: `${p.brandName} (${p.type})`,
                                    value: p.brandName,
                                    data: p
                                  }))}
                                value={localFormData.brandName ? { label: localFormData.brandName, value: localFormData.brandName } : null}
                                onChange={(val: any) => {
                                  const brand = val?.value || '';
                                  const masterData = prescriptionsData.find((p: any) => p.brandName === brand);

                                  if (masterData) {
                                    setLocalFormData({
                                      type: masterData.type || localFormData.type,
                                      category: masterData.category || localFormData.category,
                                      form: masterData.form || localFormData.form,
                                      basicSalt: masterData.basicSalt || '',
                                      brandName: brand,
                                      companyName: masterData.companyName || '',
                                      dosage: masterData.dosage || '',
                                      details: masterData.details || '',
                                      doseNo: masterData.doseNo || 0,
                                      noOfDays: masterData.noOfDays || 0,
                                      description: masterData.description || '',
                                    });
                                  } else {
                                    setLocalFormData({ ...localFormData, brandName: brand });
                                  }
                                }}
                                styles={selectStyles}
                              />
                            </Box>

                            <SimpleGrid columns={{ base: 1, sm: 3 }} spacing={3} w="full">
                              <Box>
                                <Text fontSize="10px" fontWeight="900" color="gray.700" mb={1.5}>BASIC SALT</Text>
                                <CreatableSelect
                                  isClearable
                                  isLoading={suggestionsLoading}
                                  placeholder="Salt info"
                                  options={basicSalts.map((s: string) => ({ label: s, value: s }))}
                                  value={localFormData.basicSalt ? { label: localFormData.basicSalt, value: localFormData.basicSalt } : null}
                                  onChange={(val: any) => setLocalFormData({ ...localFormData, basicSalt: val?.value || '' })}
                                  styles={selectStyles}
                                />
                              </Box>
                              <Box>
                                <Text fontSize="10px" fontWeight="900" color="gray.700" mb={1.5}>FORM</Text>
                                <CreatableSelect
                                  isClearable
                                  isLoading={suggestionsLoading}
                                  placeholder="Form..."
                                  options={forms.map((f: string) => ({ label: f, value: f }))}
                                  value={localFormData.form ? { label: localFormData.form, value: localFormData.form } : null}
                                  onChange={(val: any) => setLocalFormData({ ...localFormData, form: val?.value || '' })}
                                  styles={selectStyles}
                                />
                              </Box>
                              <Box>
                                <Text fontSize="10px" fontWeight="900" color="gray.700" mb={1.5}>COMPANY NAME</Text>
                                <CreatableSelect
                                  isClearable
                                  isLoading={suggestionsLoading}
                                  placeholder="Company..."
                                  options={companyNames.map((c: string) => ({ label: c, value: c }))}
                                  value={localFormData.companyName ? { label: localFormData.companyName, value: localFormData.companyName } : null}
                                  onChange={(val: any) => setLocalFormData({ ...localFormData, companyName: val?.value || '' })}
                                  styles={selectStyles}
                                />
                              </Box>
                            </SimpleGrid>

                            <SimpleGrid columns={3} spacing={2} w="full">
                              <Box>
                                <Text fontSize="10px" fontWeight="900" color="gray.700" mb={1.5}>DOSAGE</Text>
                                <Input
                                  bg="white"
                                  size="sm"
                                  borderRadius="lg"
                                  placeholder="1bid"
                                  value={localFormData.dosage}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setLocalFormData({ ...localFormData, dosage: val });
                                  }}
                                />
                              </Box>
                              <Box>
                                <Text fontSize="10px" fontWeight="900" color="gray.700" mb={1.5}>QTY</Text>
                                <Input
                                  bg="white"
                                  size="sm"
                                  type="number"
                                  borderRadius="lg"
                                  placeholder=""
                                  value={Number(localFormData.doseNo) === 0 ? '' : localFormData.doseNo}
                                  onChange={(e) => setLocalFormData({ ...localFormData, doseNo: parseInt(e.target.value) || 0 })}
                                />
                              </Box>
                              <Box>
                                <Text fontSize="10px" fontWeight="900" color="gray.700" mb={1.5}>PATTERN</Text>
                                <Input
                                  bg="white"
                                  size="sm"
                                  borderRadius="lg"
                                  placeholder="*_*_*"
                                  value={localFormData.details}
                                  onChange={(e) => {
                                    const pattern = e.target.value;
                                    let timesPerDay = 1;
                                    const patternMatch = pattern.match(/\d/g);
                                    if (patternMatch) {
                                      timesPerDay = patternMatch.reduce((acc, curr) => acc + parseInt(curr), 0);
                                    }
                                    setLocalFormData({
                                      ...localFormData,
                                      details: pattern,
                                      doseNo: (localFormData.noOfDays || 1) * timesPerDay
                                    });
                                  }}
                                />
                              </Box>
                            </SimpleGrid>

                            <Box w="full">
                              <Text fontSize="10px" fontWeight="900" color="gray.700" mb={1.5}>DAYS</Text>
                              <Input
                                bg="white"
                                size="sm"
                                type="number"
                                borderRadius="lg"
                                placeholder=""
                                value={Number(localFormData.noOfDays) === 0 ? '' : localFormData.noOfDays}
                                onChange={(e) => {
                                  const days = parseInt(e.target.value) || 0;
                                  // Basic auto-calc logic for Pattern (e.g. 1-0-1 or 1-1-1)
                                  let timesPerDay = 1;
                                  const patternMatch = localFormData.details.match(/\d/g);
                                  if (patternMatch) {
                                    timesPerDay = patternMatch.reduce((acc, curr) => acc + parseInt(curr), 0);
                                  } else if (localFormData.dosage.toLowerCase().includes("bid")) {
                                    timesPerDay = 2;
                                  } else if (localFormData.dosage.toLowerCase().includes("tid")) {
                                    timesPerDay = 3;
                                  } else if (localFormData.dosage.toLowerCase().includes("qid")) {
                                    timesPerDay = 4;
                                  }

                                  setLocalFormData({
                                    ...localFormData,
                                    noOfDays: days,
                                    doseNo: days * timesPerDay
                                  });
                                }}
                              />
                            </Box>

                            <Box w="full">
                              <Text fontSize="10px" fontWeight="900" color="gray.700" mb={1.5}>DESCRIPTION</Text>
                              <Textarea
                                bg="white"
                                size="sm"
                                borderRadius="lg"
                                placeholder="Instructions..."
                                value={localFormData.description}
                                onChange={(e) => setLocalFormData({ ...localFormData, description: e.target.value })}
                              />
                            </Box>

                            <Button
                              w="full"
                              colorScheme="blue"
                              size="md"
                              borderRadius="xl"
                              leftIcon={<FiPlus />}
                              onClick={() => {
                                if (!localFormData.brandName) {
                                  openNotification({ type: 'warning', title: 'Brand Name Required', message: 'Please enter a brand name at least.' });
                                  return;
                                }
                                const updatedPrescriptions = [...values.prescriptions, { ...localFormData }];
                                setFieldValue("prescriptions", updatedPrescriptions);
                                resetLocalForm();
                                if (patientId && date) {
                                  prescriptionStore.saveDailyPrescription(patientId, date, updatedPrescriptions)
                                    .catch(err => console.error("Error saving daily prescription:", err));
                                }
                              }}
                            >
                              ADD ITEM
                            </Button>
                          </VStack>
                        </Box>
                      </VStack>

                      {/* Right Column: List */}
                      <VStack align="stretch" spacing={4}>
                        <Text fontSize="11px" fontWeight="1000" color="gray.700" letterSpacing="0.1em">ADDED TO REPORT ({values.prescriptions.length})</Text>

                        {values.prescriptions.length === 0 ? (
                          <Center p={10} bg="gray.50" borderRadius="3xl" border="1px dashed" borderColor="gray.200">
                            <VStack spacing={2}>
                              <Icon as={FiPackage} fontSize="30px" color="gray.300" />
                              <Text fontSize="12px" color="gray.400" fontWeight="bold">List is empty</Text>
                            </VStack>
                          </Center>
                        ) : (
                          <VStack align="stretch" spacing={3}>
                            {values.prescriptions.map((p: any, index: number) => (
                              <Box key={index} p={4} bg="white" borderRadius="2xl" border="1px solid" borderColor="gray.100" shadow="sm" position="relative">
                                <IconButton
                                  size="xs"
                                  icon={<FiTrash2 />}
                                  colorScheme="red"
                                  variant="ghost"
                                  position="absolute"
                                  top={2}
                                  right={2}
                                  onClick={() => {
                                    const newP = values.prescriptions.filter((_: any, i: number) => i !== index);
                                    setFieldValue("prescriptions", newP);
                                    if (patientId && date) {
                                      prescriptionStore.saveDailyPrescription(patientId, date, newP)
                                        .catch(err => console.error("Error saving daily prescription:", err));
                                    }
                                  }}
                                  aria-label="Remove"
                                />
                                <VStack align="start" spacing={1}>
                                  <Badge colorScheme="blue" variant="subtle" fontSize="9px">{p.type || 'MED'}</Badge>
                                  <Text fontWeight="1000" fontSize="13px" color="blue.700">{p.brandName}</Text>
                                  <HStack spacing={4} mt={1}>
                                    <VStack align="start" spacing={0}>
                                      <Text fontSize="7px" fontWeight="900" color="gray.400">DOSAGE</Text>
                                      <Text fontSize="10px" fontWeight="bold">{p.dosage || '-'}</Text>
                                    </VStack>
                                    <VStack align="start" spacing={0}>
                                      <Text fontSize="7px" fontWeight="900" color="gray.400">QTY</Text>
                                      <Text fontSize="10px" fontWeight="bold">{p.doseNo || '0'}</Text>
                                    </VStack>
                                  </HStack>
                                </VStack>
                              </Box>
                            ))}
                          </VStack>
                        )}
                      </VStack>
                    </SimpleGrid>
                  </VStack>
                </Box>


              </VStack>
            </Form>
          )}
        </Formik>
      </Box>

      {/* SECONDARY PREVIEW DRAWER */}
      <CustomDrawer
        open={previewDrawer.open}
        close={() => setPreviewDrawer({ ...previewDrawer, open: false })}
        title="Clinical Report Preview"
        width="60vw"
        extraActions={
          <Button
            size="sm"
            colorScheme="blue"
            leftIcon={<FiDownload />}
            borderRadius="lg"
            onClick={async () => {
              setLoading(true);
              try {
                await downloadBlobOrBase64({
                  url: previewDrawer.url,
                  fileName: `Clinical_Report_${workDoneId}.pdf`,
                  mimeType: "application/pdf",
                  openAfterSave: true,
                });
              } finally {
                setLoading(false);
              }
            }}
          >
            DOWNLOAD PDF
          </Button>
        }
      >
        <Box p={{ base: 2, md: 4 }} h="calc(100vh - 100px)">
          <PdfPreviewFrame url={previewDrawer.url} title="PDF Preview" />
        </Box>
      </CustomDrawer>
    </CustomDrawer>
  );
});

const FilteredWorkDoneModal = observer(({ isOpen, onClose, patientId, treatmentId }: any) => {
  const { workDoneStore, auth: { openNotification } } = stores;
  const [loading, setLoading] = useState(false);
  const [previewDrawer, setPreviewDrawer] = useState({ open: false, url: "" });

  const [fromDate, setFromDate] = useState(getLocalDateString());
  const [toDate, setToDate] = useState(getLocalDateString());
  const [doctorIds, setDoctorIds] = useState<any[]>([]);
  const [toothNumbers, setToothNumbers] = useState<any[]>([]);
  const [reportType, setReportType] = useState("both");
  const [sittingNos, setSittingNos] = useState<any[]>([]);

  const handleDownload = async () => {
    setLoading(true);
    try {
      const selectedDoctorIds = doctorIds && doctorIds.length > 0 ? doctorIds.map((d: any) => d.value || d).join(',') : 'all';
      const selectedToothNumbers = toothNumbers && toothNumbers.length > 0 ? toothNumbers.map((t: any) => t.value || t).join(',') : 'all';
      const selectedSittingNos = sittingNos && sittingNos.length > 0 ? sittingNos.map((s: any) => s.value || s).join(',') : '';
      const filterParams = {
        treatmentId,
        fromDate: `${fromDate}T00:00:00.000Z`,
        toDate: `${toDate}T23:59:59.999Z`,
        doctorId: selectedDoctorIds,
        toothNumber: selectedToothNumbers,
        reportType,
        ...(selectedSittingNos ? { sittingNo: selectedSittingNos } : {})
      };
      await workDoneStore.downloadFilteredWorkDoneReport(patientId, filterParams, { prescriptions: [], topPadding: 150, bottomPadding: 50 });
      openNotification({
        type: "success",
        title: "Report Downloaded",
        message: "Filtered clinical report has been saved successfully."
      });
      onClose();
    } catch (err: any) {
      openNotification({
        type: "error",
        title: "Download Failed",
        message: err?.message
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = async () => {
    setLoading(true);
    try {
      const selectedDoctorIds = doctorIds && doctorIds.length > 0 ? doctorIds.map((d: any) => d.value || d).join(',') : 'all';
      const selectedToothNumbers = toothNumbers && toothNumbers.length > 0 ? toothNumbers.map((t: any) => t.value || t).join(',') : 'all';
      const selectedSittingNos = sittingNos && sittingNos.length > 0 ? sittingNos.map((s: any) => s.value || s).join(',') : '';
      const filterParams = {
        treatmentId,
        fromDate: `${fromDate}T00:00:00.000Z`,
        toDate: `${toDate}T23:59:59.999Z`,
        doctorId: selectedDoctorIds,
        toothNumber: selectedToothNumbers,
        reportType,
        ...(selectedSittingNos ? { sittingNo: selectedSittingNos } : {})
      };
      const res: any = await workDoneStore.generateFilteredWorkDoneReportBlob(patientId, filterParams, { prescriptions: [], topPadding: 150, bottomPadding: 50 });
      if (res?.url) setPreviewDrawer({ open: true, url: res.url });
    } catch (err: any) {
      openNotification({ type: "error", title: "Preview Failed", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md" isCentered>
      <ModalOverlay backdropFilter="blur(8px)" bg="blackAlpha.600" />
      <ModalContent
        borderRadius={{ base: "24px", md: "2xl" }}
        mx={{ base: 3, md: "auto" }}
        maxH={{ base: "90vh", md: "auto" }}
        overflow="hidden"
        boxShadow="2xl"
      >
        <Box bgGradient="linear(135deg, #4C1D95 0%, #6D28D9 60%, #7C3AED 100%)" color="white" px={5} py={4}>
          <HStack justify="space-between" align="center">
            <HStack spacing={3}>
              <Box p={2} bg="whiteAlpha.200" borderRadius="xl">
                <Icon as={FiFileText} fontSize="18px" color="purple.200" />
              </Box>
              <Box>
                <Text fontSize="9px" fontWeight="900" color="purple.200" textTransform="uppercase" letterSpacing="0.1em">
                  Report Generator
                </Text>
                <Heading size="sm" fontWeight="900" color="white">
                  Filtered Work & Prescription Report
                </Heading>
              </Box>
            </HStack>
            <ModalCloseButton position="static" color="white" _hover={{ bg: "whiteAlpha.200" }} />
          </HStack>
        </Box>

        <ModalBody px={{ base: 4, md: 6 }} py={4} overflowY="auto">
          <VStack spacing={3.5} align="stretch">
            {/* Side-by-side Dates to save vertical space on mobile */}
            <SimpleGrid columns={2} spacing={3}>
              <Box>
                <Text fontSize="10px" fontWeight="800" color="gray.600" textTransform="uppercase" mb={1}>FROM DATE</Text>
                <Input type="date" size="sm" h="38px" value={fromDate} onChange={(e) => setFromDate(e.target.value)} borderRadius="xl" fontWeight="700" borderColor="gray.200" />
              </Box>
              <Box>
                <Text fontSize="10px" fontWeight="800" color="gray.600" textTransform="uppercase" mb={1}>TO DATE</Text>
                <Input type="date" size="sm" h="38px" value={toDate} onChange={(e) => setToDate(e.target.value)} borderRadius="xl" fontWeight="700" borderColor="gray.200" />
              </Box>
            </SimpleGrid>

            <Box>
              <Text fontSize="10px" fontWeight="800" color="gray.600" textTransform="uppercase" mb={1}>DOCTORS (OPTIONAL)</Text>
              <CustomInput
                name="doctor"
                type="real-time-user-search"
                query={{ type: 'doctor' }}
                isMulti={true}
                value={doctorIds}
                onChange={(val: any) => setDoctorIds(val)}
                placeholder="All Doctors"
              />
            </Box>

            <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={3}>
              <Box>
                <Text fontSize="10px" fontWeight="800" color="gray.600" textTransform="uppercase" mb={1}>TOOTH NUMBERS (OPTIONAL)</Text>
                <CreatableSelect
                  isMulti
                  isClearable
                  placeholder="e.g. 11, 21..."
                  value={toothNumbers}
                  onChange={(val: any) => setToothNumbers(val)}
                  options={[]}
                  styles={{
                    control: (base) => ({ ...base, borderRadius: '12px', minHeight: '38px', fontSize: '13px' }),
                  }}
                />
              </Box>
              <Box>
                <Text fontSize="10px" fontWeight="800" color="gray.600" textTransform="uppercase" mb={1}>SITTING NUMBER (OPTIONAL)</Text>
                <CreatableSelect
                  isMulti
                  isClearable
                  placeholder="e.g. 1, 2..."
                  value={sittingNos}
                  onChange={(val: any) => setSittingNos(val)}
                  options={[]}
                  styles={{
                    control: (base) => ({ ...base, borderRadius: '12px', minHeight: '38px', fontSize: '13px' }),
                  }}
                />
              </Box>
            </SimpleGrid>

            <Box>
              <Text fontSize="10px" fontWeight="800" color="gray.600" textTransform="uppercase" mb={1}>REPORT TYPE</Text>
              <Select size="sm" h="38px" value={reportType} onChange={(e) => setReportType(e.target.value)} borderRadius="xl" fontWeight="700" borderColor="gray.200">
                <option value="both">Work Done & Prescriptions</option>
                <option value="workdone_only">Work Done Only</option>
                <option value="prescription_only">Prescriptions Only</option>
              </Select>
            </Box>
          </VStack>
        </ModalBody>

        <ModalFooter bg="gray.50" borderTop="1px solid" borderColor="gray.100" px={4} py={3}>
          <HStack w="full" spacing={2} justify="flex-end">
            <Button variant="ghost" size="sm" borderRadius="xl" fontWeight="700" onClick={onClose}>
              Cancel
            </Button>
            <Button
              colorScheme="purple"
              variant="outline"
              size="sm"
              borderRadius="xl"
              fontWeight="800"
              onClick={handlePreview}
              isLoading={loading}
              flex={{ base: 1, sm: "initial" }}
            >
              Preview
            </Button>
            <Button
              colorScheme="purple"
              size="sm"
              borderRadius="xl"
              fontWeight="800"
              onClick={handleDownload}
              isLoading={loading}
              leftIcon={<FiDownload />}
              flex={{ base: 1, sm: "initial" }}
            >
              Download
            </Button>
          </HStack>
        </ModalFooter>
      </ModalContent>

      <CustomDrawer
        open={previewDrawer.open}
        close={() => setPreviewDrawer({ ...previewDrawer, open: false })}
        title="Filtered Report Preview"
        width="60vw"
        extraActions={
          <Button
            size="sm"
            colorScheme="purple"
            leftIcon={<FiDownload />}
            borderRadius="lg"
            onClick={async () => {
              await downloadBlobOrBase64({
                url: previewDrawer.url,
                fileName: `Filtered_Report_${patientId}.pdf`,
                mimeType: "application/pdf",
                openAfterSave: true,
              });
            }}
          >
            DOWNLOAD PDF
          </Button>
        }
      >
        <Box p={{ base: 2, md: 4 }} h="calc(100vh - 100px)">
          <PdfPreviewFrame url={previewDrawer.url} title="PDF Preview" />
        </Box>
      </CustomDrawer>
    </Modal>
  );
});

const DailyPrescriptionDrawer = observer(({ isOpen, onClose, patientId, mode, filterParams }: any) => {
  const { prescriptionStore, workDoneStore, auth: { openNotification } } = stores;
  const [loading, setLoading] = useState(false);
  const [previewDrawer, setPreviewDrawer] = useState({ open: false, url: "" });
  const [dailyRecords, setDailyRecords] = useState<any[]>([]);
  const [fetchingRecords, setFetchingRecords] = useState(false);
  const [initialPrescriptions, setInitialPrescriptions] = useState<any[]>([]);
  const [fetchingDaily, setFetchingDaily] = useState(false);

  const companyId = prescriptionStore.companyId;

  const types = prescriptionStore.types || [];
  const categories = prescriptionStore.categories || [];
  const basicSalts = prescriptionStore.basicSalts || [];
  const forms = prescriptionStore.forms || [];
  const prescriptionsData = prescriptionStore.prescriptionsData || [];
  const suggestionsLoading = prescriptionStore.suggestionsLoading;
  const prescriptionsLoading = prescriptionStore.prescriptionsLoading;

  const [localFormData, setLocalFormData] = useState({
    type: '',
    category: '',
    brandName: '',
    dosage: '',
    noOfDays: 0,
    doseNo: 0,
    details: '',
    description: '',
    form: '',
    basicSalt: '',
    companyName: '',
  });

  const resetLocalForm = () => setLocalFormData({
    type: '', category: '', brandName: '', dosage: '', noOfDays: 0, doseNo: 0, details: '', description: '', form: '', basicSalt: '', companyName: '',
  });

  // Fetch records for the selected date
  const fetchRecordsForDate = async (date: string) => {
    setFetchingRecords(true);
    try {
      const compId = stores.auth.company?._id || stores.auth.company || companyId;
      const { data } = await axios.get(`/workDone/get`, {
        params: {
          patientId,
          company: compId,
          fromDate: date,
          toDate: date,
          limit: 100
        }
      });
      if (data.status === "success") {
        setDailyRecords(data.data?.data || []);
      }
    } catch (err) {
      console.error("Error fetching daily records:", err);
    } finally {
      setFetchingRecords(false);
    }
  };

  const fetchDailyPrescriptionForDate = async (date: string) => {
    if (!patientId || !date) return;
    setFetchingDaily(true);
    try {
      const res: any = await prescriptionStore.getDailyPrescription(patientId, date);
      if (res?.status === "success" && res.data && res.data.prescriptions && res.data.prescriptions.length > 0) {
        const prescriptions = res.data.prescriptions;
        setInitialPrescriptions(prescriptions);
        const lastItem = prescriptions[prescriptions.length - 1];
        setLocalFormData({
          type: lastItem.type || '',
          category: lastItem.category || '',
          brandName: lastItem.brandName || '',
          dosage: lastItem.dosage || '',
          noOfDays: lastItem.noOfDays || 0,
          doseNo: lastItem.doseNo || 0,
          details: lastItem.details || '',
          description: lastItem.description || '',
          form: lastItem.form || '',
          basicSalt: lastItem.basicSalt || '',
          companyName: lastItem.companyName || '',
        });
      } else {
        setInitialPrescriptions([]);
        resetLocalForm();
      }
    } catch (err: any) {
      console.error("Error fetching daily prescription:", err);
      setInitialPrescriptions([]);
      resetLocalForm();
    } finally {
      setFetchingDaily(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      const todayStr = getLocalDateString();
      fetchRecordsForDate(todayStr);
      fetchDailyPrescriptionForDate(todayStr);
      prescriptionStore.getPrescriptions();
      prescriptionStore.getSuggestions();
    }
  }, [isOpen, companyId]);

  const selectStyles = {
    control: (base: any) => ({
      ...base,
      borderRadius: '12px',
      fontSize: '13px',
      border: '1px solid #E2E8F0',
      '&:hover': { borderColor: '#3182ce' }
    }),
  };

  return (
    <CustomDrawer
      open={isOpen}
      close={onClose}
      title={mode === 'filtered' ? "Filtered Prescription Report" : "Daily Prescription Report"}
      width="90vw"
    >
      <Box p={0}>
        <Formik
          enableReinitialize
          initialValues={{
            date: getLocalDateString(),
            prescriptions: initialPrescriptions,
            topPadding: 150,
            bottomPadding: 50,
          }}
          onSubmit={async (values) => {
            setLoading(true);
            try {
              if (mode === 'filtered') {
                await workDoneStore.downloadFilteredWorkDoneReport(patientId, filterParams, values);
                openNotification({
                  type: "success",
                  title: "Filtered Report Downloaded",
                  message: "Filtered clinical report has been saved successfully."
                });
              } else {
                await workDoneStore.downloadDailyWorkDoneReport(patientId, values);
                openNotification({
                  type: "success",
                  title: "Daily Report Downloaded",
                  message: "Daily clinical report has been saved successfully."
                });
              }
            } catch (err: any) {
              openNotification({
                type: "error",
                title: "Download Failed",
                message: err?.message || "Something went wrong"
              });
            } finally {
              setLoading(false);
            }
          }}
        >
          {({ values, setFieldValue }) => (
            <Form>
              <VStack align="stretch" spacing={0}>
                <Box p={6} overflowY="auto" maxH="calc(100vh - 120px)">
                  <VStack align="stretch" spacing={6}>

                    {/* Header Context & Date Picker */}
                    <Box bg="purple.50" p={4} borderRadius="2xl" border="1px solid" borderColor="purple.100">
                      <HStack justify="space-between">
                        <VStack align="start" spacing={1}>
                          <Text fontSize="10px" fontWeight="1000" color="purple.500">DAILY SUMMARY</Text>
                          <HStack>
                            <Text fontSize="13px" fontWeight="bold">Select Date:</Text>
                            <Input
                              type="date"
                              size="sm"
                              w="200px"
                              bg="white"
                              borderRadius="lg"
                              value={values.date}
                              onChange={(e) => {
                                const newDate = e.target.value;
                                setFieldValue("date", newDate);
                                fetchRecordsForDate(newDate);
                                fetchDailyPrescriptionForDate(newDate);
                              }}
                            />
                          </HStack>
                        </VStack>
                        <Button
                          size="sm"
                          colorScheme="purple"
                          leftIcon={<FiEye />}
                          borderRadius="lg"
                          isLoading={loading}
                          isDisabled={dailyRecords.length === 0}
                          onClick={async () => {
                            setLoading(true);
                            try {
                              let res: any;
                              if (mode === 'filtered') {
                                res = await workDoneStore.generateFilteredWorkDoneReportBlob(patientId, filterParams, values);
                              } else {
                                res = await workDoneStore.generateDailyWorkDoneReportBlob(patientId, values);
                              }
                              if (res?.url) setPreviewDrawer({ open: true, url: res.url });
                            } catch (err: any) {
                              openNotification({ type: "error", title: "Preview Failed", message: err.message });
                            } finally {
                              setLoading(false);
                            }
                          }}
                        >
                          GENERATE PREVIEW
                        </Button>
                      </HStack>
                    </Box>

                    {/* Same Medication Form as the other drawer */}
                    <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={8} alignItems="start">
                      <VStack align="stretch" spacing={6}>
                        <Box p={5} borderRadius="2xl" border="1px solid" borderColor="gray.100" bg="white" shadow="sm">
                          <Text fontSize="11px" fontWeight="1000" color="gray.700" mb={4}>SEARCH OR ADD MEDICATION</Text>
                          <VStack spacing={4}>
                            <SimpleGrid columns={2} spacing={3} w="full">
                              <Box>
                                <Text fontSize="10px" fontWeight="900" color="gray.700" mb={1.5}>TYPE {types.length > 0 ? `(${types.length})` : '(Loading...)'}</Text>
                                <CreatableSelect
                                  isClearable
                                  isLoading={suggestionsLoading}
                                  placeholder="Type..."
                                  options={types.map((t: string) => ({ label: t, value: t }))}
                                  value={localFormData.type ? { label: localFormData.type, value: localFormData.type } : null}
                                  onChange={(val: any) => setLocalFormData({ ...localFormData, type: val?.value || '' })}
                                  styles={selectStyles}
                                />
                              </Box>
                              <Box>
                                <Text fontSize="10px" fontWeight="900" color="gray.700" mb={1.5}>CATEGORY</Text>
                                <CreatableSelect
                                  isClearable
                                  isLoading={suggestionsLoading}
                                  placeholder="Cat..."
                                  options={categories.map((c: string) => ({ label: c, value: c }))}
                                  value={localFormData.category ? { label: localFormData.category, value: localFormData.category } : null}
                                  onChange={(val: any) => setLocalFormData({ ...localFormData, category: val?.value || '' })}
                                  styles={selectStyles}
                                />
                              </Box>
                            </SimpleGrid>

                            <Box w="full">
                              <Text fontSize="10px" fontWeight="900" color="gray.700" mb={1.5}>BRAND NAME</Text>
                              <CreatableSelect
                                isClearable
                                isLoading={prescriptionsLoading}
                                placeholder="Start typing brand name to pick from Master..."
                                options={prescriptionsData
                                  .filter((p: any) => !localFormData.type || p.type === localFormData.type)
                                  .filter((p: any) => !localFormData.category || p.category === localFormData.category)
                                  .map((p: any) => ({
                                    label: `${p.brandName} (${p.type})`,
                                    value: p.brandName,
                                    data: p
                                  }))}
                                value={localFormData.brandName ? { label: localFormData.brandName, value: localFormData.brandName } : null}
                                onChange={(val: any) => {
                                  const brand = val?.value || '';
                                  const masterData = prescriptionsData.find((p: any) => p.brandName === brand);
                                  if (masterData) {
                                    setLocalFormData({
                                      ...localFormData,
                                      type: masterData.type || localFormData.type,
                                      category: masterData.category || localFormData.category,
                                      form: masterData.form || localFormData.form,
                                      basicSalt: masterData.basicSalt || '',
                                      brandName: brand,
                                      companyName: masterData.companyName || '',
                                      dosage: masterData.dosage || '',
                                      details: masterData.details || '',
                                      doseNo: masterData.doseNo || 0,
                                      noOfDays: masterData.noOfDays || 0,
                                      description: masterData.description || '',
                                    });
                                  } else {
                                    setLocalFormData({ ...localFormData, brandName: brand });
                                  }
                                }}
                                styles={selectStyles}
                              />
                            </Box>

                            <SimpleGrid columns={2} spacing={3} w="full">
                              <Box>
                                <Text fontSize="10px" fontWeight="900" color="gray.700" mb={1.5}>BASIC SALT</Text>
                                <CreatableSelect
                                  isClearable
                                  isLoading={suggestionsLoading}
                                  placeholder="Salt info"
                                  options={basicSalts.map((s: string) => ({ label: s, value: s }))}
                                  value={localFormData.basicSalt ? { label: localFormData.basicSalt, value: localFormData.basicSalt } : null}
                                  onChange={(val: any) => setLocalFormData({ ...localFormData, basicSalt: val?.value || '' })}
                                  styles={selectStyles}
                                />
                              </Box>
                              <Box>
                                <Text fontSize="10px" fontWeight="900" color="gray.700" mb={1.5}>FORM</Text>
                                <CreatableSelect
                                  isClearable
                                  isLoading={suggestionsLoading}
                                  placeholder="Form..."
                                  options={forms.map((f: string) => ({ label: f, value: f }))}
                                  value={localFormData.form ? { label: localFormData.form, value: localFormData.form } : null}
                                  onChange={(val: any) => setLocalFormData({ ...localFormData, form: val?.value || '' })}
                                  styles={selectStyles}
                                />
                              </Box>
                            </SimpleGrid>

                            <SimpleGrid columns={3} spacing={2} w="full">
                              <Box>
                                <Text fontSize="10px" fontWeight="900" color="gray.700" mb={1.5}>DOSAGE</Text>
                                <Input bg="white" size="sm" borderRadius="lg" placeholder="1bid" value={localFormData.dosage} onChange={(e) => setLocalFormData({ ...localFormData, dosage: e.target.value })} />
                              </Box>
                              <Box>
                                <Text fontSize="10px" fontWeight="900" color="gray.700" mb={1.5}>QTY</Text>
                                <Input bg="white" size="sm" type="number" borderRadius="lg" placeholder="0" value={localFormData.doseNo || ''} onChange={(e) => setLocalFormData({ ...localFormData, doseNo: parseInt(e.target.value) || 0 })} />
                              </Box>
                              <Box>
                                <Text fontSize="10px" fontWeight="900" color="gray.700" mb={1.5}>PATTERN</Text>
                                <Input
                                  bg="white"
                                  size="sm"
                                  borderRadius="lg"
                                  placeholder="*_*_*"
                                  value={localFormData.details}
                                  onChange={(e) => {
                                    const pattern = e.target.value;
                                    let timesPerDay = 1;
                                    const patternMatch = pattern.match(/\d/g);
                                    if (patternMatch) {
                                      timesPerDay = patternMatch.reduce((acc, curr) => acc + parseInt(curr), 0);
                                    }
                                    setLocalFormData({
                                      ...localFormData,
                                      details: pattern,
                                      doseNo: (localFormData.noOfDays || 1) * timesPerDay
                                    });
                                  }}
                                />
                              </Box>
                            </SimpleGrid>

                            <Box w="full">
                              <Text fontSize="10px" fontWeight="900" color="gray.700" mb={1.5}>DAYS</Text>
                              <Input
                                bg="white"
                                size="sm"
                                type="number"
                                borderRadius="lg"
                                placeholder="0"
                                value={localFormData.noOfDays || ''}
                                onChange={(e) => {
                                  const days = parseInt(e.target.value) || 0;
                                  let timesPerDay = 1;
                                  const patternMatch = localFormData.details.match(/\d/g);
                                  if (patternMatch) {
                                    timesPerDay = patternMatch.reduce((acc, curr) => acc + parseInt(curr), 0);
                                  } else if (localFormData.dosage.toLowerCase().includes("bid")) {
                                    timesPerDay = 2;
                                  } else if (localFormData.dosage.toLowerCase().includes("tid")) {
                                    timesPerDay = 3;
                                  } else if (localFormData.dosage.toLowerCase().includes("qid")) {
                                    timesPerDay = 4;
                                  }

                                  setLocalFormData({
                                    ...localFormData,
                                    noOfDays: days,
                                    doseNo: days * timesPerDay
                                  });
                                }}
                              />
                            </Box>

                            <Box w="full">
                              <Text fontSize="10px" fontWeight="900" color="gray.700" mb={1.5}>DESCRIPTION</Text>
                              <Textarea
                                bg="white"
                                size="sm"
                                borderRadius="lg"
                                placeholder="Instructions..."
                                value={localFormData.description}
                                onChange={(e) => setLocalFormData({ ...localFormData, description: e.target.value })}
                              />
                            </Box>

                            <Button
                              w="full"
                              colorScheme="purple"
                              size="md"
                              borderRadius="xl"
                              leftIcon={<FiPlus />}
                              onClick={() => {
                                if (!localFormData.brandName) return;
                                const updatedPrescriptions = [...values.prescriptions, { ...localFormData }];
                                setFieldValue("prescriptions", updatedPrescriptions);
                                resetLocalForm();
                                if (patientId && values.date) {
                                  prescriptionStore.saveDailyPrescription(patientId, values.date, updatedPrescriptions)
                                    .catch(err => console.error("Error saving daily prescription:", err));
                                }
                              }}
                            >
                              ADD ITEM
                            </Button>
                          </VStack>
                        </Box>
                      </VStack>

                      <VStack align="stretch" spacing={4}>
                        <Text fontSize="11px" fontWeight="1000" color="gray.700">ADDED TO DAILY REPORT ({values.prescriptions.length})</Text>
                        <VStack align="stretch" spacing={3}>
                          {values.prescriptions.map((p: any, index: number) => (
                            <Box key={index} p={4} bg="white" borderRadius="2xl" border="1px solid" borderColor="gray.100" shadow="sm" position="relative">
                              <IconButton size="xs" icon={<FiTrash2 />} colorScheme="red" variant="ghost" position="absolute" top={2} right={2} onClick={() => {
                                const newP = values.prescriptions.filter((_: any, i: number) => i !== index);
                                setFieldValue("prescriptions", newP);
                                if (patientId && values.date) {
                                  prescriptionStore.saveDailyPrescription(patientId, values.date, newP)
                                    .catch(err => console.error("Error saving daily prescription:", err));
                                }
                              }} aria-label="Remove" />
                              <VStack align="start" spacing={1}>
                                <Badge colorScheme="purple" variant="subtle" fontSize="9px">{p.type || 'MED'}</Badge>
                                <Text fontWeight="1000" fontSize="13px" color="purple.700">{p.brandName}</Text>
                                <Text fontSize="10px" color="gray.700" fontWeight="bold">{p.basicSalt}</Text>

                                <HStack spacing={4} mt={1}>
                                  <VStack align="start" spacing={0}>
                                    <Text fontSize="7px" fontWeight="900" color="gray.400">DOSAGE</Text>
                                    <Text fontSize="10px" fontWeight="bold">{p.dosage || '-'}</Text>
                                  </VStack>
                                  <VStack align="start" spacing={0}>
                                    <Text fontSize="7px" fontWeight="900" color="gray.400">QTY</Text>
                                    <Text fontSize="10px" fontWeight="bold">{p.doseNo || '0'}</Text>
                                  </VStack>
                                  <VStack align="start" spacing={0}>
                                    <Text fontSize="7px" fontWeight="900" color="gray.400">PATTERN</Text>
                                    <Text fontSize="10px" fontWeight="bold">{p.details || '-'}</Text>
                                  </VStack>
                                </HStack>

                                {p.description && (
                                  <Box mt={1} p={1.5} bg="purple.50" borderRadius="md" w="full">
                                    <Text fontSize="9px" color="purple.600" fontStyle="italic">{p.description}</Text>
                                  </Box>
                                )}
                              </VStack>
                            </Box>
                          ))}
                        </VStack>
                      </VStack>
                    </SimpleGrid>
                  </VStack>
                </Box>

                <Box p={6} borderTop="1px solid" borderColor="gray.100" bg="white">
                  <HStack justify="space-between">
                    <Button variant="ghost" onClick={onClose} borderRadius="xl">CANCEL</Button>
                    <Button
                      colorScheme="purple"
                      type="submit"
                      isLoading={loading}
                      borderRadius="xl"
                      size="lg"
                      px={10}
                      leftIcon={<FiDownload />}
                      isDisabled={values.prescriptions.length === 0}
                    >
                      {mode === 'filtered' ? "FILTERED WORK AND PRESCRIPTION PDF" : "DOWNLOAD DAILY PDF"}
                    </Button>
                  </HStack>
                </Box>
              </VStack>
            </Form>
          )}
        </Formik>
      </Box>

      {/* Preview Sub-Drawer */}
      <CustomDrawer
        open={previewDrawer.open}
        close={() => setPreviewDrawer({ ...previewDrawer, open: false })}
        title="Daily Report Preview"
        width="60vw"
        extraActions={
          <Button
            size="sm"
            colorScheme="purple"
            leftIcon={<FiDownload />}
            borderRadius="lg"
            onClick={async () => {
              await downloadBlobOrBase64({
                url: previewDrawer.url,
                fileName: `Daily_Report_${patientId}.pdf`,
                mimeType: "application/pdf",
                openAfterSave: true,
              });
            }}
          >
            DOWNLOAD PDF
          </Button>
        }
      >
        <Box p={{ base: 2, md: 4 }} h="calc(100vh - 100px)">
          <PdfPreviewFrame url={previewDrawer.url} title="PDF Preview" />
        </Box>
      </CustomDrawer>

    </CustomDrawer>
  );
});

export default WorkDoneList;
