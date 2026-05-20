"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const specialties = [
  "All Specialties",
  "Cardiologist",
  "Dermatologist",
  "Pediatrician",
  "Orthopedic Surgeon",
  "Neurologist",
  "Psychiatrist",
  "General Physician",
];

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState("All Specialties");
  const [sortBy, setSortBy] = useState("rating");

  useEffect(() => {
    setLoading(true);
    fetch("/api/doctors")
      .then((res) => res.json())
      .then((data) => {
        setDoctors(data);
        setLoading(false);
      })
      .catch((err) => {
        setError("Failed to load doctors");
        setLoading(false);
      });
  }, []);

  const filteredDoctors = doctors.filter((doctor) => {
    const name = `${doctor.firstName} ${doctor.lastName}`.toLowerCase();
    const matchesSearch =
      name.includes(searchTerm.toLowerCase()) ||
      doctor.specialty.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpecialty =
      selectedSpecialty === "All Specialties" || doctor.specialty === selectedSpecialty;
    return matchesSearch && matchesSpecialty;
  });

  const sortedDoctors = [...filteredDoctors].sort((a, b) => {
    switch (sortBy) {
      case "rating":
        return b.rating - a.rating;
      case "experience":
        return b.experience - a.experience;
      case "name":
        return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
      default:
        return 0;
    }
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Find Your Doctor</h1>
          <p className="text-gray-600">Browse and book appointments with qualified healthcare professionals</p>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8 p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div>
              <Label htmlFor="search">Search Doctors</Label>
              <Input
                id="search"
                placeholder="Search by name or specialty..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {/* Specialty Filter */}
            <div>
              <Label htmlFor="specialty">Specialty</Label>
              <select
                id="specialty"
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                {specialties.map((specialty) => (
                  <option key={specialty} value={specialty}>
                    {specialty}
                  </option>
                ))}
              </select>
            </div>
            {/* Sort By */}
            <div>
              <Label htmlFor="sort">Sort By</Label>
              <select
                id="sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="rating">Highest Rating</option>
                <option value="experience">Most Experience</option>
                <option value="name">Name A-Z</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600">
            {loading
              ? <span className="flex items-center"><svg className="animate-spin h-5 w-5 text-indigo-600 mr-2" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg>Loading doctors...</span>
              : error
              ? <Badge variant="destructive">{error}</Badge>
              : `Showing ${sortedDoctors.length} doctor${sortedDoctors.length !== 1 ? "s" : ""}`}
          </p>
        </div>

        {/* Doctors Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-full text-center text-gray-500">
              <svg className="animate-spin h-8 w-8 text-indigo-600 mx-auto mb-2" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg>
              Loading...
            </div>
          ) : error ? (
            <div className="col-span-full text-center">
              <Badge variant="destructive">{error}</Badge>
            </div>
          ) : sortedDoctors.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <Badge>No doctors found</Badge>
            </div>
          ) : (
            sortedDoctors.map((doctor) => (
              <Card key={doctor.id} className="p-6 flex flex-col gap-4 transition-shadow duration-150 hover:shadow-lg hover:-translate-y-1">
                <div className="flex items-center gap-4">
                  <Avatar>
                    <span className="bg-indigo-100 text-indigo-700 rounded-full w-12 h-12 flex items-center justify-center text-lg font-bold">
                      {doctor.firstName[0]}
                      {doctor.lastName[0]}
                    </span>
                  </Avatar>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Dr. {doctor.firstName} {doctor.lastName}
                    </h3>
                    <p className="text-sm text-indigo-600 font-medium">{doctor.specialty}</p>
                    <p className="text-sm text-gray-500">{doctor.location}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{doctor.rating.toFixed(1)} ★</Badge>
                    <span className="text-sm text-gray-600">({doctor.totalReviews} reviews)</span>
                  </div>
                  <span className="text-sm text-gray-500">{doctor.experience} years exp.</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={doctor.isAvailable ? "text-green-600" : "text-red-600"}>
                    {doctor.isAvailable ? "Available" : "Not Available"}
                  </span>
                  <span className="text-sm text-gray-600 font-medium">
                    Fee: ₹{doctor.consultationFee}
                  </span>
                </div>
                <Button asChild className="w-full mt-2 transition-transform duration-150 hover:scale-105 hover:bg-indigo-700">
                  <Link href={`/doctors/${doctor.id}/book`}>
                    Book Appointment
                  </Link>
                </Button>
              </Card>
            ))
          )}
        </div>
        <hr className="my-8 border-gray-200" />
      </div>
    </div>
  );
} 