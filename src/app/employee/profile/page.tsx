"use client";

import { useState } from "react";
import Link from "next/link";
import {
  User,
  BriefcaseBusiness,
  MapPin,
  Phone,
  Mail,
  Heart,
  GraduationCap,
  Home,
  ShieldCheck,
  Pencil,
  Save,
  X,
  Trash2,
  ChevronDown,
  CheckCircle2,
} from "lucide-react";
import { useMyEmployeeProfile, useUpdateMyEmployeeProfile } from "@/hooks/useEmployees";

const editableProfileFields = new Set(["name", "location", "primaryContact"]);

/* =========================================================
   TYPES
========================================================= */

type Education = {
  id: number;
  qualification: string;
  degree: string;
  specialization: string;
  university: string;
  passingYear: string;
  percentage: string;
  grade: string;
};

type ProfileData = {
  name: string;
  employeeId: string;
  companyEmail: string;
  location: string;
  primaryContact: string;
  extension: string;

  bloodGroup: string;
  dateOfBirth: string;
  nationality: string;
  maritalStatus: string;
  marriageDate: string;
  spouse: string;
  placeOfBirth: string;
  residentialStatus: string;
  fatherName: string;
  religion: string;
  physicallyChallenged: string;
  internationalEmployee: string;
  height: string;
  weight: string;
  identificationMark: string;
  hobby: string;
  caste: string;

  address: string;
  contactName: string;
  contactEmail: string;
  phone1: string;
  phone2: string;
  mobile: string;
  addressExtension: string;
  fax: string;
};

/* =========================================================
   INITIAL DATA
========================================================= */

const initialProfile: ProfileData = {
  name: "",
  employeeId: "",
  companyEmail: "",
  location: "",
  primaryContact: "",
  extension: "",

  bloodGroup: "",
  dateOfBirth: "",
  nationality: "",
  maritalStatus: "",
  marriageDate: "",
  spouse: "",
  placeOfBirth: "",
  residentialStatus: "",
  fatherName: "",
  religion: "",
  physicallyChallenged: "",
  internationalEmployee: "",
  height: "",
  weight: "",
  identificationMark: "",
  hobby: "",
  caste: "",

  address: "",
  contactName: "",
  contactEmail: "",
  phone1: "",
  phone2: "",
  mobile: "",
  addressExtension: "",
  fax: "",
};

const initialEducation: Education[] = [];

/* =========================================================
   FIELD
========================================================= */

function ProfileField({
  label,
  value,
  name,
  onChange,
  disabled = false,
  type = "text",
  placeholder = "Not provided",
}: {
  label: string;
  value: string;
  name: string;
  onChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  disabled?: boolean;
  type?: string;
  placeholder?: string;
}) {
  const fieldDisabled = disabled || !editableProfileFields.has(name);
  return (
    <div className="min-w-0">
      <label className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.02em] text-[#718096]">
        {label}
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        disabled={fieldDisabled}
        placeholder={placeholder}
        className={`
          h-[44px]
          w-full
          rounded-[10px]
          border
          px-3.5
          text-[13px]
          outline-none
          transition-all
          ${
            disabled
              ? `
                border-[#edf0f4]
                bg-[#f8fafc]
                text-[#667085]
                placeholder:text-[#a8b2c0]
              `
              : `
                border-[#dfe5ed]
                bg-white
                text-[#344054]
                placeholder:text-[#a8b2c0]
                hover:border-[#cbd5e1]
                focus:border-[#647ff2]
                focus:ring-4
                focus:ring-[#647ff2]/10
              `
          }
        `}
      />
    </div>
  );
}

/* =========================================================
   SELECT
========================================================= */

function SelectField({
  label,
  value,
  name,
  options,
  onChange,
  disabled = false,
}: {
  label: string;
  value: string;
  name: string;
  options: string[];
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  disabled?: boolean;
}) {
  const fieldDisabled = disabled || !editableProfileFields.has(name);
  return (
    <div className="min-w-0">
      <label className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.02em] text-[#718096]">
        {label}
      </label>

      <div className="relative">
        <select
          name={name}
          value={value}
          onChange={onChange}
          disabled={fieldDisabled}
          className={`
            h-[44px]
            w-full
            appearance-none
            rounded-[10px]
            border
            px-3.5
            pr-10
            text-[13px]
            outline-none
            transition-all
            ${
              disabled
                ? `
                  cursor-not-allowed
                  border-[#edf0f4]
                  bg-[#f8fafc]
                  text-[#667085]
                `
                : `
                  cursor-pointer
                  border-[#dfe5ed]
                  bg-white
                  text-[#344054]
                  hover:border-[#cbd5e1]
                  focus:border-[#647ff2]
                  focus:ring-4
                  focus:ring-[#647ff2]/10
                `
            }
          `}
        >
          <option value="">Not provided</option>

          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>

        <ChevronDown
          size={15}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98a2b3]"
        />
      </div>
    </div>
  );
}

/* =========================================================
   SECTION CARD
========================================================= */

function SectionCard({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className="
        overflow-hidden
        rounded-[18px]
        border
        border-[#e7ebf1]
        bg-white
        shadow-[0_3px_15px_rgba(15,23,42,0.035)]
      "
    >
      {/* SECTION HEADER */}

      <div
        className="
          flex
          items-center
          gap-3
          border-b
          border-[#edf0f4]
          px-5
          py-4
          sm:px-6
        "
      >
        <div
          className="
            flex
            h-[38px]
            w-[38px]
            shrink-0
            items-center
            justify-center
            rounded-[11px]
            bg-[#f0f4ff]
            text-[#596ff2]
          "
        >
          {icon}
        </div>

        <div>
          <h2 className="text-[14px] font-bold text-[#25324a]">
            {title}
          </h2>

          <p className="mt-0.5 text-[10px] text-[#98a2b3]">
            {description}
          </p>
        </div>
      </div>

      {/* CONTENT */}

      <div className="p-5 sm:p-6">
        {children}
      </div>
    </section>
  );
}

/* =========================================================
   QUICK INFO
========================================================= */

function QuickInfo({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div
        className="
          flex
          h-[38px]
          w-[38px]
          shrink-0
          items-center
          justify-center
          rounded-[11px]
          bg-[#f4f6ff]
          text-[#5c72f4]
        "
      >
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-[9px] font-medium uppercase tracking-wide text-[#98a2b3]">
          {label}
        </p>

        <p className="mt-0.5 truncate text-[12px] font-semibold text-[#42526b]">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   PAGE
========================================================= */

export default function EmployeeProfilePage() {

  const {
    data: currentUser,
    isLoading: currentUserLoading,
    isError: currentUserError,
  } = useMyEmployeeProfile();
  const updateProfile = useUpdateMyEmployeeProfile();

  const [profile, setProfile] =
    useState<ProfileData>(initialProfile);

  const [education, setEducation] =
    useState<Education[]>(initialEducation);

  const [editing, setEditing] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [saved, setSaved] =
    useState(false);
  const [saveError, setSaveError] = useState("");

  const profileData: ProfileData = currentUser
    ? {
        ...profile,
        name: editing ? profile.name : currentUser.name,
        employeeId: currentUser.loginId,
        companyEmail: currentUser.email,
        location: editing ? profile.location : currentUser.location || "",
        primaryContact: editing ? profile.primaryContact : currentUser.phone || "",
      }
    : profile;

  const startEditing = () => {
    if (!currentUser) return;
    setProfile((previous) => ({
      ...previous,
      name: currentUser.name,
      employeeId: currentUser.loginId,
      companyEmail: currentUser.email,
      location: currentUser.location || "",
      primaryContact: currentUser.phone || "",
    }));
    setEditing(true);
    setSaved(false);
    setSaveError("");
  };

  /* =====================================================
     HANDLE PROFILE CHANGE
  ===================================================== */

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSaved(false);
  };

  const handleEducationChange = (
    id: number,
    field: keyof Education,
    value: string
  ) => {
    setEducation((previous) =>
      previous.map((item) => item.id === id ? { ...item, [field]: value } : item)
    );
    setSaved(false);
  };

  const deleteEducation = (id: number) => {
    setEducation((previous) => previous.filter((item) => item.id !== id));
  };

  /* =====================================================
     SAVE
  ===================================================== */

  const handleSave = async () => {
    try {
      setSaving(true);
      setSaveError("");
      await updateProfile.mutateAsync({
        name: profile.name,
        phone: profile.primaryContact,
        location: profile.location,
      });
      setSaving(false);
      setEditing(false);
      setSaved(true);
    } catch (error) {
      console.error(error);
      setSaveError(
        (error as { response?: { data?: { message?: string } } }).response?.data?.message ||
          "Unable to save your profile."
      );
      setSaving(false);
    }
  };

  /* =====================================================
     CANCEL
  ===================================================== */

  const handleCancel = () => {
    setEducation(initialEducation);
    setEditing(false);
    setSaved(false);
  };

  /* =====================================================
     INITIALS
  ===================================================== */

  const initials = profileData.name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (currentUserLoading) {
    return <p className="p-8 text-sm text-gray-500">Loading your employee profile...</p>;
  }
  if (currentUserError || !currentUser) {
    return <p role="alert" className="p-8 text-sm text-red-700">Unable to load your employee profile.</p>;
  }

  return (
    <div className="min-h-screen w-full bg-slate-50/50">
      {/* =================================================
          PAGE HEADER
      ================================================= */}

      <div
        className="
          border-b
          border-[#e9edf3]
          bg-white
        "
      >
        <div
          className="
            flex
            min-h-[76px]
            w-full
            items-center
            justify-between
            gap-4
            px-5
            py-4
            lg:px-7
          "
        >
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-[20px] font-bold tracking-[-0.02em] text-[#26364a]">
                My Profile
              </h1>

              {saved && (
                <span
                  className="
                    inline-flex
                    items-center
                    gap-1.5
                    rounded-full
                    bg-[#ecfdf3]
                    px-2.5
                    py-1
                    text-[10px]
                    font-semibold
                    text-[#15945c]
                  "
                >
                  <CheckCircle2 size={12} />
                  Saved
                </span>
              )}
            </div>

            <p className="mt-1 text-[11px] text-[#8b98a8]">
              Manage your personal and employee information
            </p>
          </div>

          {!editing ? (
            <button
              onClick={startEditing}
              className="
                inline-flex
                h-[40px]
                shrink-0
                items-center
                gap-2
                rounded-[10px]
                bg-[#5844ee]
                px-5
                text-[12px]
                font-semibold
                text-white
                shadow-[0_7px_18px_rgba(88,68,238,0.2)]
                transition
                hover:bg-[#4936db]
              "
            >
              <Pencil size={14} />
              Edit Profile
            </button>
          ) : (
            <div className="flex shrink-0 items-center gap-2">
              <button
                onClick={handleCancel}
                className="
                  inline-flex
                  h-[40px]
                  items-center
                  gap-2
                  rounded-[10px]
                  border
                  border-[#dfe5ed]
                  bg-white
                  px-4
                  text-[12px]
                  font-semibold
                  text-[#667085]
                  transition
                  hover:bg-[#f8fafc]
                "
              >
                <X size={14} />
                Cancel
              </button>

              <button
                onClick={handleSave}
                disabled={saving}
                className="
                  inline-flex
                  h-[40px]
                  items-center
                  gap-2
                  rounded-[10px]
                  bg-[#5844ee]
                  px-5
                  text-[12px]
                  font-semibold
                  text-white
                  transition
                  hover:bg-[#4936db]
                  disabled:cursor-not-allowed
                  disabled:opacity-60
                "
              >
                <Save size={14} />

                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* =================================================
          MAIN CONTENT

          IMPORTANT:
          No max-w + mx-auto here.
          This removes the large empty space on the left.
      ================================================= */}

      <main className="w-full px-4 py-5 sm:px-5 lg:px-6 xl:px-7">
        <div className="w-full space-y-5">
          {/* =================================================
              EMPLOYEE HERO
          ================================================= */}

          <section
            className="
              relative
              overflow-hidden
              rounded-[18px]
              border
              border-[#e3e8f1]
              bg-white
              shadow-[0_5px_22px_rgba(30,45,80,0.045)]
            "
          >
            {/* BACKGROUND */}

            <div
              className="
                absolute
                inset-x-0
                top-0
                h-[125px]
                overflow-hidden
                bg-gradient-to-r
                from-[#eef3ff]
                via-[#f8f5ff]
                to-[#f1f0ff]
              "
            >
              <div
                className="
                  absolute
                  -right-8
                  -top-24
                  h-[210px]
                  w-[210px]
                  rounded-full
                  bg-white/60
                "
              />

              <div
                className="
                  absolute
                  right-[130px]
                  -top-16
                  h-[155px]
                  w-[155px]
                  rounded-full
                  bg-[#e5ddff]/45
                "
              />

              <div
                className="
                  absolute
                  right-[270px]
                  top-[-50px]
                  h-[130px]
                  w-[130px]
                  rounded-full
                  bg-white/40
                "
              />
            </div>

            {/* TOP LABEL */}

            <div className="relative z-10 px-6 pt-5">
              <span
                className="
                  inline-flex
                  rounded-full
                  border
                  border-[#dbe3ff]
                  bg-white/80
                  px-3
                  py-1
                  text-[9px]
                  font-semibold
                  text-[#586ff2]
                  backdrop-blur
                "
              >
                Employee Profile
              </span>
            </div>

            {/* =================================================
                EMPLOYEE INFO

                FIX:
                No negative margin.
                Name is now always visible.
            ================================================= */}

            <div
              className="
                relative
                z-10
                flex
                flex-col
                gap-5
                px-6
                pb-5
                pt-5
                sm:flex-row
                sm:items-center
                sm:justify-between
              "
            >
              {/* LEFT */}

              <div className="flex min-w-0 items-center gap-4">
                {/* AVATAR */}

                <div
                  className="
                    relative
                    flex
                    h-[82px]
                    w-[82px]
                    shrink-0
                    items-center
                    justify-center
                    rounded-[18px]
                    border-[4px]
                    border-white
                    bg-gradient-to-br
                    from-[#6654f6]
                    to-[#8c51e8]
                    text-[25px]
                    font-bold
                    text-white
                    shadow-[0_8px_24px_rgba(91,76,230,0.24)]
                  "
                >
                  {initials}

                  <span
                    className="
                      absolute
                      bottom-[-1px]
                      right-[-1px]
                      h-[17px]
                      w-[17px]
                      rounded-full
                      border-[3px]
                      border-white
                      bg-[#22c55e]
                    "
                  />
                </div>

                {/* NAME */}

                <div className="min-w-0">
                  <h2
                    className="
                      truncate
                      text-[21px]
                      font-bold
                      leading-tight
                      tracking-[-0.02em]
                      text-[#1f2d43]
                    "
                  >
                    {profileData.name}
                  </h2>

                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-[#8190a5]">
                    <span>
                      Employee ID
                    </span>

                    <span className="font-bold text-[#40506a]">
                      {profileData.employeeId}
                    </span>

                    <span className="text-[#c4cbd5]">
                      •
                    </span>

                    <span>Employee</span>
                  </div>
                </div>
              </div>

              {/* STATUS */}

              <div
                className="
                  inline-flex
                  w-fit
                  shrink-0
                  items-center
                  gap-2
                  self-start
                  rounded-full
                  border
                  border-[#c9f0dd]
                  bg-[#effcf5]
                  px-3.5
                  py-2
                  text-[10px]
                  font-bold
                  text-[#12945b]
                  sm:self-center
                "
              >
                <span className="h-[7px] w-[7px] rounded-full bg-[#22c55e]" />
                {currentUser.employmentStatus.replace("_", " ")}
              </div>
            </div>

            {/* =================================================
                QUICK INFO
            ================================================= */}

            <div
              className="
                relative
                z-10
                grid
                grid-cols-1
                border-t
                border-[#edf0f4]
                sm:grid-cols-2
                lg:grid-cols-4
              "
            >
              <div className="px-6 py-4 lg:border-r lg:border-[#edf0f4]">
                <QuickInfo
                  icon={<Mail size={16} />}
                  label="Company Email"
                  value={profileData.companyEmail}
                />
              </div>

              <div className="px-6 py-4 sm:border-l sm:border-[#edf0f4] lg:border-l-0 lg:border-r lg:border-[#edf0f4]">
                <QuickInfo
                  icon={<MapPin size={16} />}
                  label="Location"
                  value={profileData.location}
                />
              </div>

              <div className="px-6 py-4 lg:border-r lg:border-[#edf0f4]">
                <QuickInfo
                  icon={<Phone size={16} />}
                  label="Contact"
                  value={profileData.primaryContact}
                />
              </div>

              <div className="px-6 py-4">
                <QuickInfo
                  icon={<BriefcaseBusiness size={16} />}
                  label="Employee ID"
                  value={profileData.employeeId}
                />
              </div>
            </div>
          </section>

          {saveError && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {saveError}
            </p>
          )}

          <section className="rounded-[18px] border border-[#e7ebf1] bg-white px-5 py-4">
            <Link href={`/employees/${currentUser.id}`} className="text-sm font-semibold text-[#5844ee] hover:underline">
              View profile picture and employee documents
            </Link>
          </section>

          {/* =================================================
              PROFILE
          ================================================= */}

          <SectionCard
            icon={<User size={18} />}
            title="Profile"
            description="Basic employee information"
          >
            <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2 xl:grid-cols-3">
              <ProfileField
                label="Name"
                name="name"
                value={profileData.name}
                onChange={handleChange}
                disabled={!editing}
              />

              <ProfileField
                label="Employee ID"
                name="employeeId"
                value={profileData.employeeId}
                onChange={handleChange}
                disabled
              />

              <ProfileField
                label="Company Email"
                name="companyEmail"
                value={profileData.companyEmail}
                onChange={handleChange}
                disabled
                type="email"
              />

              <ProfileField
                label="Location"
                name="location"
                value={profileData.location}
                onChange={handleChange}
                disabled={!editing}
              />

              <ProfileField
                label="Primary Contact No."
                name="primaryContact"
                value={profileData.primaryContact}
                onChange={handleChange}
                disabled={!editing}
              />

              <ProfileField
                label="Extension"
                name="extension"
                value={profileData.extension}
                onChange={handleChange}
                disabled={!editing}
              />
            </div>
          </SectionCard>

          {/* =================================================
              PERSONAL
          ================================================= */}

          <SectionCard
            icon={<Heart size={18} />}
            title="Personal"
            description="Personal and identification details"
          >
            <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2 xl:grid-cols-4">
              <SelectField
                label="Blood Group"
                name="bloodGroup"
                value={profileData.bloodGroup}
                onChange={handleChange}
                disabled={!editing}
                options={[
                  "A+",
                  "A-",
                  "B+",
                  "B-",
                  "AB+",
                  "AB-",
                  "O+",
                  "O-",
                ]}
              />

              <ProfileField
                label="Date of Birth"
                name="dateOfBirth"
                type="date"
                value={profileData.dateOfBirth}
                onChange={handleChange}
                disabled={!editing}
              />

              <ProfileField
                label="Nationality"
                name="nationality"
                value={profileData.nationality}
                onChange={handleChange}
                disabled={!editing}
              />

              <SelectField
                label="Marital Status"
                name="maritalStatus"
                value={profileData.maritalStatus}
                onChange={handleChange}
                disabled={!editing}
                options={[
                  "Single",
                  "Married",
                  "Divorced",
                  "Widowed",
                ]}
              />

              <ProfileField
                label="Marriage Date"
                name="marriageDate"
                type="date"
                value={profileData.marriageDate}
                onChange={handleChange}
                disabled={!editing}
              />

              <ProfileField
                label="Spouse"
                name="spouse"
                value={profileData.spouse}
                onChange={handleChange}
                disabled={!editing}
              />

              <ProfileField
                label="Place of Birth"
                name="placeOfBirth"
                value={profileData.placeOfBirth}
                onChange={handleChange}
                disabled={!editing}
              />

              <SelectField
                label="Residential Status"
                name="residentialStatus"
                value={profileData.residentialStatus}
                onChange={handleChange}
                disabled={!editing}
                options={[
                  "Resident",
                  "Non Resident",
                  "Permanent Resident",
                ]}
              />

              <ProfileField
                label="Father Name"
                name="fatherName"
                value={profileData.fatherName}
                onChange={handleChange}
                disabled={!editing}
              />

              <ProfileField
                label="Religion"
                name="religion"
                value={profileData.religion}
                onChange={handleChange}
                disabled={!editing}
              />

              <SelectField
                label="Physically Challenged"
                name="physicallyChallenged"
                value={profileData.physicallyChallenged}
                onChange={handleChange}
                disabled={!editing}
                options={["Yes", "No"]}
              />

              <SelectField
                label="International Employee"
                name="internationalEmployee"
                value={profileData.internationalEmployee}
                onChange={handleChange}
                disabled={!editing}
                options={["Yes", "No"]}
              />

              <ProfileField
                label="Height"
                name="height"
                value={profileData.height}
                onChange={handleChange}
                disabled={!editing}
                placeholder="e.g. 170 cm"
              />

              <ProfileField
                label="Weight"
                name="weight"
                value={profileData.weight}
                onChange={handleChange}
                disabled={!editing}
                placeholder="e.g. 65 kg"
              />

              <ProfileField
                label="Identification Mark"
                name="identificationMark"
                value={profileData.identificationMark}
                onChange={handleChange}
                disabled={!editing}
              />

              <ProfileField
                label="Hobby"
                name="hobby"
                value={profileData.hobby}
                onChange={handleChange}
                disabled={!editing}
              />

              <ProfileField
                label="Caste"
                name="caste"
                value={profileData.caste}
                onChange={handleChange}
                disabled={!editing}
              />
            </div>
          </SectionCard>

          {/* =================================================
              ADDRESS
          ================================================= */}

          <SectionCard
            icon={<Home size={18} />}
            title="Address"
            description="Residential and emergency contact information"
          >
            <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2 xl:grid-cols-3">
              {/* ADDRESS */}

              <div className="md:col-span-2 xl:col-span-3">
                <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.02em] text-[#718096]">
                  Address
                </label>

                <textarea
                  name="address"
                  value={profileData.address}
                  onChange={(e) => {
                    setProfile((prev) => ({
                      ...prev,
                      address: e.target.value,
                    }));

                    setSaved(false);
                  }}
                  disabled={!editing}
                  rows={3}
                  placeholder="Not provided"
                  className={`
                    min-h-[90px]
                    w-full
                    resize-none
                    rounded-[10px]
                    border
                    px-3.5
                    py-3
                    text-[13px]
                    outline-none
                    transition
                    ${
                      !editing
                        ? `
                          cursor-not-allowed
                          border-[#edf0f4]
                          bg-[#f8fafc]
                          text-[#667085]
                        `
                        : `
                          border-[#dfe5ed]
                          bg-white
                          text-[#344054]
                          focus:border-[#647ff2]
                          focus:ring-4
                          focus:ring-[#647ff2]/10
                        `
                    }
                  `}
                />
              </div>

              <ProfileField
                label="Name"
                name="contactName"
                value={profileData.contactName}
                onChange={handleChange}
                disabled={!editing}
              />

              <ProfileField
                label="Email"
                name="contactEmail"
                value={profileData.contactEmail}
                onChange={handleChange}
                disabled={!editing}
                type="email"
              />

              <ProfileField
                label="Phone 1"
                name="phone1"
                value={profileData.phone1}
                onChange={handleChange}
                disabled={!editing}
              />

              <ProfileField
                label="Phone 2"
                name="phone2"
                value={profileData.phone2}
                onChange={handleChange}
                disabled={!editing}
              />

              <ProfileField
                label="Mobile"
                name="mobile"
                value={profileData.mobile}
                onChange={handleChange}
                disabled={!editing}
              />

              <ProfileField
                label="Extension"
                name="addressExtension"
                value={profileData.addressExtension}
                onChange={handleChange}
                disabled={!editing}
              />

              <ProfileField
                label="Fax"
                name="fax"
                value={profileData.fax}
                onChange={handleChange}
                disabled={!editing}
              />
            </div>
          </SectionCard>

          {/* =================================================
              EDUCATION
          ================================================= */}

          <SectionCard
            icon={<GraduationCap size={18} />}
            title="Education"
            description="Academic qualifications and achievements"
          >
            <div className="space-y-4">
              {education.map((item, index) => (
                <div
                  key={item.id}
                  className="
                    rounded-[14px]
                    border
                    border-[#e8ecf2]
                    bg-[#fafbfd]
                    p-5
                  "
                >
                  {/* EDUCATION HEADER */}

                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="
                          flex
                          h-9
                          w-9
                          items-center
                          justify-center
                          rounded-[10px]
                          bg-[#eef2ff]
                          text-[11px]
                          font-bold
                          text-[#596ff2]
                        "
                      >
                        {index + 1}
                      </div>

                      <div>
                        <h3 className="text-[13px] font-bold text-[#344054]">
                          Education #{index + 1}
                        </h3>

                        <p className="mt-0.5 text-[10px] text-[#98a2b3]">
                          Academic qualification
                        </p>
                      </div>
                    </div>

                    {editing && education.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          deleteEducation(item.id)
                        }
                        className="
                          flex
                          h-8
                          w-8
                          items-center
                          justify-center
                          rounded-lg
                          text-[#ef4444]
                          transition
                          hover:bg-red-50
                        "
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>

                  {/* FIELDS */}

                  <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2 xl:grid-cols-4">
                    <SelectField
                      label="Qualification"
                      name="qualification"
                      value={item.qualification}
                      disabled={!editing}
                      onChange={(e) =>
                        handleEducationChange(
                          item.id,
                          "qualification",
                          e.target.value
                        )
                      }
                      options={[
                        "High School",
                        "Intermediate",
                        "Diploma",
                        "Graduation",
                        "Post Graduation",
                        "PhD",
                      ]}
                    />

                    <ProfileField
                      label="Degree / Course"
                      name="degree"
                      value={item.degree}
                      onChange={(e) =>
                        handleEducationChange(
                          item.id,
                          "degree",
                          e.target.value
                        )
                      }
                      disabled={!editing}
                    />

                    <ProfileField
                      label="Specialization"
                      name="specialization"
                      value={item.specialization}
                      onChange={(e) =>
                        handleEducationChange(
                          item.id,
                          "specialization",
                          e.target.value
                        )
                      }
                      disabled={!editing}
                    />

                    <ProfileField
                      label="University / Institute"
                      name="university"
                      value={item.university}
                      onChange={(e) =>
                        handleEducationChange(
                          item.id,
                          "university",
                          e.target.value
                        )
                      }
                      disabled={!editing}
                    />

                    <ProfileField
                      label="Passing Year"
                      name="passingYear"
                      value={item.passingYear}
                      onChange={(e) =>
                        handleEducationChange(
                          item.id,
                          "passingYear",
                          e.target.value
                        )
                      }
                      disabled={!editing}
                    />

                    <ProfileField
                      label="Percentage / CGPA"
                      name="percentage"
                      value={item.percentage}
                      onChange={(e) =>
                        handleEducationChange(
                          item.id,
                          "percentage",
                          e.target.value
                        )
                      }
                      disabled={!editing}
                    />

                    <ProfileField
                      label="Grade"
                      name="grade"
                      value={item.grade}
                      onChange={(e) =>
                        handleEducationChange(
                          item.id,
                          "grade",
                          e.target.value
                        )
                      }
                      disabled={!editing}
                    />
                  </div>
                </div>
              ))}

              {/* ADD */}

              {editing && (
                <p className="text-xs text-gray-500">Education records are managed by HR.</p>
              )}
            </div>
          </SectionCard>

          {/* =================================================
              INFO BOX
          ================================================= */}

          <div
            className="
              flex
              items-start
              gap-3
              rounded-[15px]
              border
              border-[#dce6ff]
              bg-[#f5f8ff]
              p-5
            "
          >
            <div
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-[10px]
                bg-white
                text-[#596ff2]
                shadow-sm
              "
            >
              <ShieldCheck size={18} />
            </div>

            <div>
              <h3 className="text-[12px] font-bold text-[#344054]">
                Keep your information up to date
              </h3>

              <p className="mt-1 text-[11px] leading-5 text-[#758398]">
                Make sure your personal contact and emergency
                information is accurate so HR can reach you when
                required.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}