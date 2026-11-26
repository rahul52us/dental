"use client";
import {
  Box,
  Button,
  Flex,
  Grid,
  GridItem,
  SimpleGrid,
  Text,
  useColorModeValue,
  HStack,
  IconButton,
  VStack,
} from "@chakra-ui/react";
import { Formik, Form as FormikForm, FieldArray } from "formik";
import { AddIcon, DeleteIcon } from "@chakra-ui/icons";
import { observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import CustomInput from "../../../component/config/component/customInput/CustomInput";
import { genderOptions } from "../../../config/constant";
import { languagesList } from "./utils/constant";
import { labDoctorValidationSchema } from "./utils/validation";

const Form = observer(({ loading, initialData, onSubmit, isOpen, onClose, isEdit }: any) => {
  const [formData, setFormData] = useState<any>({
    labDoctorName: "",
    dob: "",
    gender: "",
    languages: [],
    address: "",
    mobileNumber: "",
    email: "",
    staffDetails: [],
  });

  const bgBox = useColorModeValue("white", "darkBrand.100");
  const borderColor = useColorModeValue("brand.200", "darkBrand.200");
  const staffBoxBg = useColorModeValue("gray.50", "whiteAlpha.50");
  const textColor = useColorModeValue("gray.800", "gray.100");
  const cancelColor = useColorModeValue("gray.700", "gray.200");
  const cancelBorder = useColorModeValue("gray.300", "whiteAlpha.300");
  const cancelHoverBg = useColorModeValue("gray.100", "whiteAlpha.100");

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        gender: genderOptions.find((g: any) => g.value === initialData.gender) || "",
        languages: initialData.languages?.map((l: string) => ({ label: l, value: l })) || [],
        dob: initialData.dob ? new Date(initialData.dob).toISOString().split("T")[0] : "",
        staffDetails: initialData.staffDetails || [],
      });
    } else {
      setFormData({
        labDoctorName: "",
        dob: "",
        gender: "",
        languages: [],
        address: "",
        mobileNumber: "",
        email: "",
        staffDetails: [],
      });
    }
  }, [initialData, isOpen]);

  return (
    isOpen && (
      <Formik
        initialValues={formData}
        validationSchema={labDoctorValidationSchema}
        enableReinitialize={true}
        onSubmit={async (values: any) => {
          onSubmit({
            ...values,
            gender: values.gender?.value || values.gender,
            languages: values.languages?.map((l: any) => l.value || l) || [],
          });
        }}
      >
        {({
          values,
          handleChange,
          handleSubmit,
          setFieldValue,
          errors,
          touched,
        }: any) => {
          return (
            <FormikForm onSubmit={handleSubmit}>
              <Grid templateColumns="1fr" gap={{ base: 4, md: 6 }} mb={6}>
                <GridItem>
                  <Flex justify={{ base: "flex-end", md: "space-between" }} align="center" mb={{ base: 3, md: 6 }}>
                    <Text fontSize="2xl" fontWeight="bold" color={textColor} display={{ base: "none", md: "block" }}>
                      {isEdit ? "Edit Lab Doctor" : "New Lab Doctor"}
                    </Text>
                    <HStack spacing={3} w={{ base: "100%", md: "auto" }}>
                      <Button
                        variant="outline"
                        color={cancelColor}
                        borderColor={cancelBorder}
                        _hover={{ bg: cancelHoverBg }}
                        onClick={onClose}
                        borderRadius="xl"
                        flex={{ base: 1, md: "initial" }}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        bgGradient="linear(135deg, var(--chakra-colors-custom-dark-primary, #0C4A6E) 0%, var(--chakra-colors-custom-light-primary, #0D9488) 100%)"
                        color="white"
                        _hover={{ bgGradient: "linear(135deg, var(--chakra-colors-custom-dark-primary, #082F49) 0%, var(--chakra-colors-custom-light-primary, #0F766E) 100%)" }}
                        _active={{ transform: "scale(0.98)" }}
                        isLoading={loading}
                        borderRadius="xl"
                        fontWeight="800"
                        px={6}
                        shadow="md"
                        flex={{ base: 1, md: "initial" }}
                      >
                        {isEdit ? "Update" : "Save"}
                      </Button>
                    </HStack>
                  </Flex>
                </GridItem>

                <GridItem>
                  <SimpleGrid columns={{ base: 1, md: 2 }} spacing={{ base: 3.5, md: 5 }} p={{ base: 3.5, md: 5 }} borderWidth={1} borderRadius="xl" bg={bgBox} borderColor={borderColor} boxShadow="sm">
                    <CustomInput
                      label="Doctor Name"
                      name="labDoctorName"
                      placeholder="Enter Name"
                      value={values.labDoctorName}
                      onChange={handleChange}
                      required={true}
                      error={errors.labDoctorName && touched.labDoctorName}
                      showError={errors.labDoctorName && touched.labDoctorName}
                    />
                    <CustomInput
                      label="Email"
                      name="email"
                      placeholder="Enter Email"
                      value={values.email}
                      onChange={handleChange}
                      error={errors.email && touched.email}
                      showError={errors.email && touched.email}
                    />
                    <CustomInput
                      label="Mobile Number"
                      name="mobileNumber"
                      placeholder="Enter Mobile Number"
                      value={values.mobileNumber}
                      onChange={handleChange}
                      required={true}
                      error={errors.mobileNumber && touched.mobileNumber}
                      showError={errors.mobileNumber && touched.mobileNumber}
                    />
                    <CustomInput
                      label="Date of Birth"
                      name="dob"
                      type="date"
                      value={values.dob}
                      onChange={handleChange}
                      required={true}
                      error={errors.dob && touched.dob}
                      showError={errors.dob && touched.dob}
                    />
                    <CustomInput
                      label="Gender"
                      name="gender"
                      type="select"
                      options={genderOptions}
                      value={values.gender}
                      onChange={(e: any) => setFieldValue("gender", e)}
                      required={true}
                      error={errors.gender && touched.gender}
                      showError={errors.gender && touched.gender}
                    />
                    <CustomInput
                      label="Languages"
                      name="languages"
                      type="select"
                      isMulti={true}
                      options={languagesList}
                      value={values.languages}
                      onChange={(e: any) => setFieldValue("languages", e)}
                      required={true}
                      error={errors.languages && touched.languages}
                      showError={errors.languages && touched.languages}
                    />
                    <GridItem colSpan={{ base: 1, md: 2 }}>
                      <CustomInput
                        label="Address"
                        name="address"
                        type="textarea"
                        placeholder="Enter Address"
                        value={values.address}
                        onChange={handleChange}
                        required={true}
                        error={errors.address && touched.address}
                        showError={errors.address && touched.address}
                      />
                    </GridItem>
                  </SimpleGrid>
                </GridItem>

                <GridItem>
                  <Box p={{ base: 3.5, md: 5 }} borderWidth={1} borderRadius="xl" bg={bgBox} borderColor={borderColor} boxShadow="sm">
                    <FieldArray name="staffDetails">
                      {({ push, remove }) => (
                        <Box>
                          <Flex justify="space-between" align="center" mb={4}>
                            <Text fontSize={{ base: "md", md: "lg" }} fontWeight="bold">
                              Staff Details
                            </Text>
                            <Button
                              leftIcon={<AddIcon />}
                              bgGradient="linear(135deg, var(--chakra-colors-custom-dark-primary, #0C4A6E) 0%, var(--chakra-colors-custom-light-primary, #0D9488) 100%)"
                              color="white"
                              _hover={{ bgGradient: "linear(135deg, var(--chakra-colors-custom-dark-primary, #082F49) 0%, var(--chakra-colors-custom-light-primary, #0F766E) 100%)" }}
                              size="sm"
                              borderRadius="lg"
                              fontWeight="700"
                              onClick={() => push({ name: "", email: "", address: "", phone: "" })}
                            >
                              Add Staff
                            </Button>
                          </Flex>
                          <VStack spacing={4} align="stretch">
                            {values.staffDetails?.map((staff: any, index: number) => (
                              <Box
                                key={index}
                                p={4}
                                borderWidth={1}
                                borderRadius="lg"
                                position="relative"
                                bg={staffBoxBg}
                              >
                                <IconButton
                                  aria-label="Remove Staff"
                                  icon={<DeleteIcon />}
                                  size="sm"
                                  colorScheme="red"
                                  position="absolute"
                                  top={2}
                                  right={2}
                                  onClick={() => remove(index)}
                                  variant="ghost"
                                />
                                <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={4}>
                                  <CustomInput
                                    label="Staff Name"
                                    name={`staffDetails[${index}].name`}
                                    value={staff.name}
                                    onChange={handleChange}
                                    placeholder="Enter Name"
                                  />
                                  <CustomInput
                                    label="Email"
                                    name={`staffDetails[${index}].email`}
                                    value={staff.email}
                                    onChange={handleChange}
                                    placeholder="Enter Email"
                                  />
                                  <CustomInput
                                    label="Phone"
                                    name={`staffDetails[${index}].phone`}
                                    value={staff.phone}
                                    onChange={handleChange}
                                    placeholder="Enter Phone"
                                  />
                                  <CustomInput
                                    label="Address"
                                    name={`staffDetails[${index}].address`}
                                    value={staff.address}
                                    onChange={handleChange}
                                    placeholder="Enter Address"
                                  />
                                </SimpleGrid>
                              </Box>
                            ))}
                            {(!values.staffDetails || values.staffDetails.length === 0) && (
                              <Text color="gray.500" fontStyle="italic" textAlign="center">
                                No staff details added yet.
                              </Text>
                            )}
                          </VStack>
                        </Box>
                      )}
                    </FieldArray>
                  </Box>
                </GridItem>
              </Grid>
            </FormikForm>
          );
        }}
      </Formik>
    )
  );
});

export default Form;
