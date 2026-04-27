import * as yup from "yup";

/**
 * Shared Yup schema used by BOTH the Formik POC and the React Hook Form POC.
 * This proves the validation layer is library-agnostic — the same schema
 * plugs into Formik's `validationSchema` prop AND react-hook-form's
 * `yupResolver`.
 */
export const ROLE_OPTIONS = [
  { label: "Admin", value: "admin" },
  { label: "Member", value: "member" },
  { label: "Guest", value: "guest" },
] as const;

export type Role = (typeof ROLE_OPTIONS)[number]["value"];

export interface RegistrationFormValues {
  fullName: string;
  email: string;
  password: string;
  role: Role | "";
  bio: string;
  acceptTerms: boolean;
}

export const initialRegistrationValues: RegistrationFormValues = {
  fullName: "",
  email: "",
  password: "",
  role: "",
  bio: "",
  acceptTerms: false,
};

export const registrationSchema: yup.ObjectSchema<RegistrationFormValues> = yup.object({
  fullName: yup.string().trim().required("Full name is required").min(2, "At least 2 characters"),
  email: yup.string().trim().required("Email is required").email("Must be a valid email"),
  password: yup
    .string()
    .required("Password is required")
    .min(8, "At least 8 characters")
    .matches(/\d/, "Must contain a digit"),
  role: yup
    .mixed<Role | "">()
    .required("Role is required")
    .oneOf(["admin", "member", "guest"], "Invalid role"),
  bio: yup.string().max(200, "Max 200 characters").default(""),
  acceptTerms: yup
    .boolean()
    .required()
    .oneOf([true], "You must accept the terms")
    .default(false),
});
