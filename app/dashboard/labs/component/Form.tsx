"use client";
import {
  SimpleGrid,
  Button,
  Grid,
  GridItem,
  Text,
  Flex,
  useColorModeValue,
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { Formik, Form as FormikForm } from "formik";
import CustomInput from "../../../component/config/component/customInput/CustomInput";
import { generateIntialValues } from "./utils/function";
import AddressesInput from "./formElement/AddressInput";
import {
  createValidationSchema,
  updateValidationSchema,
} from "./utils/validation";
import ItemOrderingInput from "./formElement/ItemOrders";
import BankDetailsInput from "./formElement/BankDetailsInput";
import StaffInput from "./formElement/StaffInput";
import { useTranslation } from "react-i18next";

const Form = ({
  loading,
  initialData,
  onSubmit,
  isOpen,
  onClose,
  isEdit,
}: any) => {
  const [formData, setFormData] = useState<any>(initialData);
  const { t } = useTranslation();
  const headingColor = useColorModeValue("gray.800", "white");
  const cardBorderColor = useColorModeValue("gray.200", "darkBrand.200");
  const cardBg = useColorModeValue("white", "darkBrand.100");

  useEffect(() => {
    if (initialData) {
      setFormData(generateIntialValues(initialData));
    }
  }, [initialData]);

  return (
    isOpen && (
      <Formik
        initialValues={formData}
        validationSchema={
          isEdit ? updateValidationSchema : createValidationSchema
        }
        enableReinitialize={true}
        onSubmit={async (values: any) => {
          onSubmit(values);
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
              <Grid
                templateColumns={{ base: "1fr", md: "1fr 1fr" }}
                gap={6}
                mb={6}
                alignItems="center"
              >
                {/* Section 1: Personal Info */}
                <GridItem colSpan={{ base: 1, md: 2 }}>
                  <Text fontSize="lg" fontWeight="semibold" mb={4} color={headingColor}>
                    {t("labs.form.labInformation")}
                  </Text>

                  <SimpleGrid columns={{ base: 1, md: 1 }} spacing={4}>
                    {/* Basic Details */}
                    <Grid
                      gridTemplateColumns={{ base: "1fr", md: "1fr 1fr" }}
                      gap={5}
                      p={4}
                      borderWidth={1}
                      borderColor={cardBorderColor}
                      borderRadius="xl"
                      boxShadow="sm"
                      bg={cardBg}
                      mt={3}
                    >
                      <CustomInput
                        label={t("labs.form.nameLabel")}
                        name="name"
                        placeholder={t("labs.form.enterName")}
                        value={values.name}
                        required={true}
                        onChange={handleChange}
                        error={errors?.name}
                        showError={errors.name && touched.name}
                      />
                    </Grid>
                    <AddressesInput
                      values={values}
                      handleChange={handleChange}
                      errors={errors}
                    />
                  </SimpleGrid>
                  <StaffInput
                    errors={errors}
                    setFieldValue={setFieldValue}
                    values={values}
                  />
                </GridItem>
                {!initialData?.name && <ItemOrderingInput
                  errors={errors}
                  setFieldValue={setFieldValue}
                  values={values}
                />}
                <BankDetailsInput
                  errors={errors}
                  setFieldValue={setFieldValue}
                  values={values}
                />
              </Grid>
              <Flex justifyContent="flex-end" mt={4}>
                <Flex gap={4}>
                  <Button
                    colorScheme="red"
                    size="lg"
                    bgColor="red"
                    onClick={onClose}
                    _hover={{ bg: "red.500" }}
                    width="auto"
                  >
                    {t("labs.form.cancel")}
                  </Button>
                  <Button
                    type="submit"
                    colorScheme="teal"
                    isLoading={loading}
                    loadingText="Submitting"
                    size="lg"
                    _hover={{ bg: "teal.500" }}
                    width="auto"
                  >
                    {initialData?.name ? t("labs.form.update") : t("labs.form.save")}
                  </Button>
                </Flex>
              </Flex>
            </FormikForm>
          );
        }}
      </Formik>
    )
  );
};

export default Form;