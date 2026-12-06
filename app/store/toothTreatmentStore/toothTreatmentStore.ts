import { makeAutoObservable } from "mobx";
import axios from "axios";
import { authStore } from "../authStore/authStore";
import { adultTeeth, childTeeth, getTeethByType } from "../../component/common/TeethModel/DentalChartComponent/utils/teethData";

interface ToothTreatment {
  data: any[];
  totalItems: number;
  totalPages: number;
  loading: boolean;
}

class ToothTreatmentStore {
  toothTreatment: ToothTreatment = {
    data: [],
    totalItems: 0,
    totalPages: 0,
    loading: false,
  };

  todayToothTreatment: ToothTreatment = {
    data: [],
    totalItems: 0,
    totalPages: 0,
    loading: false,
  };

  lastExaminingDoctor: any = null;

  constructor() {
    makeAutoObservable(this);
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem("lastExaminingDoctor");
      if (saved) {
        try {
          this.lastExaminingDoctor = JSON.parse(saved);
        } catch (e) {
          console.error("Failed to parse lastExaminingDoctor", e);
        }
      }
    }
  }

  setLastExaminingDoctor = (doctor: any) => {
    this.lastExaminingDoctor = doctor;
    if (typeof window !== "undefined") {
      sessionStorage.setItem("lastExaminingDoctor", JSON.stringify(doctor));
    }
  };

  // Common get with search and pagination support
  getToothTreatmentById = async (sendData: { treatmentId?: string, appointmentId?: string }) => {
    try {
      if (sendData.appointmentId) {
        const { data } = await axios.get("/toothTreatment/get", {
          params: { company: authStore.company, appointmentId: sendData.appointmentId, limit: 1 }
        });
        const rawItems = data?.data?.data || data?.data || [];
        return { status: "success", data: rawItems[0] || null };
      }

      const { data } = await axios.get(`/toothTreatment/${sendData.treatmentId}`, {
        params: { company: authStore.company }
      });
      return data;
    } catch (error) {
      console.error("Error fetching treatment by id:", error);
      throw error;
    }
  };

  getToothTreatmentCountByDate = async (sendData: { patientId: any }) => {
    try {
      const companyId = localStorage.getItem("companyId");
      const compId = authStore.company?._id || authStore.company || companyId;
      const params = {
        company: compId,
        patientId: sendData.patientId,
      };
      const { data } = await axios.get("/toothTreatment/count-by-date", { params });
      return data;
    } catch (err: any) {
      console.error("Failed to fetch treatment count by date:", err);
      return Promise.reject(err?.response?.data || err);
    }
  };

  _mapTreatmentData = (rawItems: any[]) => {
    return rawItems.map((it: any) => {
      const fdi = it?.tooth || "--";
      const notation = it?.toothNotation || "fdi";
      const dentition = it?.dentitionType || "adult";

      const allTeeth = getTeethByType(dentition as any);
      const toothObj = allTeeth.find(t => t.id === fdi);

      const toothUniversal = toothObj?.universal || "--";
      const toothPalmer = toothObj?.palmer || "--";

      let toothLabel = `FDI ${fdi}`;
      if (notation === "universal") toothLabel = `U ${toothUniversal}`;
      else if (notation === "palmer") toothLabel = `P ${toothPalmer}`;

      return {
        ...it,
        patientName: it?.patient?.name,
        doctorName: it?.doctor?.name,
        examiningDoctorName: it?.examiningDoctor?.name,
        toothFDI: fdi,
        toothUniversal: toothUniversal,
        toothPalmer: toothPalmer,
        toothName: toothLabel,
      };
    });
  };

  getToothTreatments = async (sendData: {
    page: number;
    search: string;
    category?: string;
    patientId?: any;
    fdi?: string;
    complaintType?: string;
    toDate?: string;
    status?: string;
    sittingNo?: any;
  }) => {

    console.log("Fetching tooth treatments with params:", sendData);
    this.toothTreatment.loading = true;
    try {
      const params: any = {
        page: sendData.page,
        limit: 10,
        company: authStore.company,
        patientId: sendData.patientId,
        patient: sendData.patientId,
      };

      if (sendData.fdi) params.fdi = sendData.fdi;
      if (sendData.search) params.search = sendData.search;
      if (sendData.toDate) params.toDate = sendData.toDate;
      if (sendData.status && sendData.status !== 'all') params.status = sendData.status;
      if (sendData.sittingNo !== undefined && sendData.sittingNo !== "") params.sittingNo = sendData.sittingNo;


      const cType = sendData.complaintType || sendData.category;
      if (cType && cType !== 'all') {
        params.complaintType = cType;
      }

      console.log("FINAL API PARAMS (getToothTreatments):", params);

      const { data } = await axios.get("/toothTreatment/get", { params });
      const rawItems = data?.data?.data || data?.data || [];
      this.toothTreatment.data = this._mapTreatmentData(rawItems);

      const totalItems = data?.data?.totalItems || data?.totalItems || data?.count || rawItems.length || 0;
      this.toothTreatment.totalItems = totalItems;
      this.toothTreatment.totalPages = Math.ceil(totalItems / 10) || 1;

      return data;
    } catch (err: any) {
      console.error("Error fetching treatments:", err);
      return Promise.reject(err?.response?.data || err);
    } finally {
      this.toothTreatment.loading = false;
    }
  };

  getTodayCount = async (sendData: { patientId: any, date?: string, complaintType?: string, search?: string, status?: string }) => {
    console.log("Fetching tooth count for patient:", sendData.patientId, "on date:", sendData.date || "Today");
    try {
      const params: any = {
        company: authStore.company,
        patientId: sendData.patientId,
        patient: sendData.patientId,
        date: sendData.date,
      };

      if (sendData.complaintType && sendData.complaintType !== 'all') params.complaintType = sendData.complaintType;
      if (sendData.search) params.search = sendData.search;
      if (sendData.status && sendData.status !== 'all') params.status = sendData.status;

      console.log("FINAL API PARAMS (getTodayCount):", params);

      const { data } = await axios.get("/toothTreatment/today-count", { params });
      const totalItems = data?.data?.totalItems || 0;
      this.todayToothTreatment.totalItems = totalItems;
      return totalItems;
    } catch (err: any) {
      console.error("Error fetching today's count:", err);
      return Promise.reject(err?.response?.data || err);
    }
  };

  getTodayToothTreatments = async (sendData: { patientId: any, date?: string, complaintType?: string, search?: string, status?: string }) => {
    console.log("Fetching tooth treatments for patient:", sendData.patientId, "on date:", sendData.date || "Today");
    this.todayToothTreatment.loading = true;
    try {
      const params: any = {
        company: authStore.company,
        patientId: sendData.patientId,
        patient: sendData.patientId,
        date: sendData.date,
      };

      if (sendData.complaintType && sendData.complaintType !== 'all') params.complaintType = sendData.complaintType;
      if (sendData.search) params.search = sendData.search;
      if (sendData.status && sendData.status !== 'all') params.status = sendData.status;

      console.log("FINAL API PARAMS (getTodayToothTreatments):", params);

      const { data } = await axios.get("/toothTreatment/today", { params });
      const rawItems = data?.data?.data || data?.data || [];
      this.todayToothTreatment.data = this._mapTreatmentData(rawItems);

      const totalItems = data?.data?.totalItems || data?.totalItems || data?.count || rawItems.length || 0;
      this.todayToothTreatment.totalItems = totalItems;
      this.todayToothTreatment.totalPages = 1;

      return data;
    } catch (err: any) {
      console.error("Error fetching today's treatments:", err);
      return Promise.reject(err?.response?.data || err);
    } finally {
      this.todayToothTreatment.loading = false;
    }
  };

  getToothHighlights = async (sendData: {
    patientId: any;
    toDate?: string;
  }) => {
    try {
      const params: any = {
        patientId: sendData.patientId,
        patient: sendData.patientId,
        company: authStore.company,
      };
      if (sendData.toDate) params.toDate = sendData.toDate;

      const { data } = await axios.get("/toothTreatment/highlights", { params });
      return data;
    } catch (err: any) {
      console.error("Error fetching highlights:", err);
      return Promise.reject(err?.response?.data || err);
    }
  };

  getChartData = async (sendData: {
    patientId: any;
    date?: string;
  }) => {
    try {
      const params: any = {
        patientId: sendData.patientId,
        patient: sendData.patientId,
        company: authStore.company,
      };
      if (sendData.date) params.date = sendData.date;

      const { data } = await axios.get("/toothTreatment/get-chart-data", { params });
      return data;
    } catch (err: any) {
      console.error("Error fetching chart highlights:", err);
      return Promise.reject(err?.response?.data || err);
    }
  };

  getBySittingNo = async (sittingNo: number, patientId: any, statusFilter: string = "all") => {
    this.toothTreatment.loading = true;
    try {
      const params: any = {
        sittingNo,
        status: statusFilter,
        patientId,
        company: authStore.company,
      };

      const { data } = await axios.get("/toothTreatment/by-sitting", { params });
      const rawItems = data?.data?.data || data?.data || [];
      this.toothTreatment.data = this._mapTreatmentData(rawItems);

      const totalItems = data?.data?.totalItems || data?.totalItems || data?.count || rawItems.length || 0;
      this.toothTreatment.totalItems = totalItems;
      this.toothTreatment.totalPages = 1;

      return data;
    } catch (err: any) {
      console.error("Error fetching treatments by sitting no:", err);
      return Promise.reject(err?.response?.data || err);
    } finally {
      this.toothTreatment.loading = false;
    }
  };


  // Create Treatment
  createToothTreatment = async (sendData: any) => {
    try {
      const { data } = await axios.post("/toothTreatment/create", { ...sendData, company: authStore.company });
      return data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err);
    }
  };

  updateToothTreatment = async (sendData: any) => {
    try {
      const { data } = await axios.put(`/toothTreatment/${sendData.treatmentId}`, { ...sendData, company: authStore.company });
      return data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err);
    }
  };

  completeToothTreatmentAndWorkDone = async (treatmentId: string) => {
    try {
      const { data } = await axios.put(`/toothTreatment/${treatmentId}/complete-all`, { company: authStore.company });
      return data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err);
    }
  };

  assignSittingNo = async (sendData: { treatmentId: string, sittingNo: number | string }) => {
    try {
      const { data } = await axios.put(`/toothTreatment/${sendData.treatmentId}/sitting`, sendData);
      return data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err);
    }
  };

  deleteToothTreatment = async (treatmentId: string) => {
    try {
      const { data } = await axios.delete(`/toothTreatment/${treatmentId}`);
      return data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err);
    }
  };

  getTreatmentCountByDate = async (sendData: { patientId: any }) => {
    try {
      const params = {
        company: authStore.company,
        patientId: sendData.patientId,
      };
      const { data } = await axios.get("/toothTreatment/count-by-date", { params });
      return data;
    } catch (err: any) {
      console.error("Error fetching treatment counts by date:", err);
      return Promise.reject(err?.response?.data || err);
    }
  };

  getTreatmentGroupedByDate = async (sendData: { patientId: any }) => {
    try {
      const params = {
        company: authStore.company,
        patientId: sendData.patientId,
      };
      const { data } = await axios.get("/treatment/grouped-by-date", { params });
      return data;
    } catch (err: any) {
      console.error("Error fetching treatment grouped by date:", err);
      return Promise.reject(err?.response?.data || err);
    }
  };

  fetchFilteredTreatmentTablePDFBase64 = async (patientId: string, params: any) => {
    try {
      const response = await axios.get(`/toothTreatment/generate-filtered-table-pdf/${patientId}`, { params });
      return response.data;
    } catch (err: any) {
      return Promise.reject(err?.response?.data || err);
    }
  };

  fetchGlobalFilteredTreatmentPDFBase64 = async (sendData: { fromDate?: string; toDate?: string; status?: string }) => {
    try {
      const companyId = localStorage.getItem("companyId");
      const compId = authStore.company?._id || authStore.company || companyId;

      const params = {
        ...sendData,
        company: compId,
      };

      const { data } = await axios.get("/toothTreatment/generate-global-filtered-table-pdf", {
        params,
        responseType: 'blob'
      });

      return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            const base64data = reader.result.split(',')[1];
            resolve(base64data);
          } else {
            reject(new Error("Failed to read blob as base64"));
          }
        };
        reader.onerror = reject;
        reader.readAsDataURL(data);
      });
    } catch (err: any) {
      console.error("Error generating global filtered treatment PDF:", err);
      return Promise.reject(err);
    }
  };
}


export const toothTreatmentStore = new ToothTreatmentStore();
export default toothTreatmentStore;
