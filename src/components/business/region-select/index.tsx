"use client"

import * as React from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { regionData } from "@/libs/region-data"

interface RegionSelectProps {
  onRegionChange?: (region: { province: string; city: string; district: string }) => void
}

export function RegionSelect({ onRegionChange }: RegionSelectProps) {
  const [province, setProvince] = React.useState<string>("")
  const [city, setCity] = React.useState<string>("")
  const [district, setDistrict] = React.useState<string>("")

  const provinces = Object.keys(regionData)
  const cities = province && regionData[province] ? Object.keys(regionData[province]) : []
  const districts = city && province && regionData[province]?.[city] ? regionData[province][city] : []

  const handleProvinceChange = (val: string | null) => {
    const newVal = val || ""
    setProvince(newVal)
    
    // 如果是直辖市（只有1个城市选项），自动选中该城市
    const availableCities = newVal && regionData[newVal] ? Object.keys(regionData[newVal]) : []
    const autoSelectCity = availableCities.length === 1 ? availableCities[0] : ""
    
    setCity(autoSelectCity)
    setDistrict("")
    
    if (onRegionChange) {
      onRegionChange({ province: newVal, city: autoSelectCity, district: "" })
    }
  }

  const handleCityChange = (val: string | null) => {
    const newVal = val || ""
    setCity(newVal)
    setDistrict("")
    if (onRegionChange) {
      onRegionChange({ province, city: newVal, district: "" })
    }
  }

  const handleDistrictChange = (val: string | null) => {
    const newVal = val || ""
    setDistrict(newVal)
    if (onRegionChange) {
      onRegionChange({ province, city, district: newVal })
    }
  }

  return (
    <div className="grid grid-cols-3 gap-2">
      <Select value={province} onValueChange={handleProvinceChange}>
        <SelectTrigger className="w-full bg-background text-foreground">
          <SelectValue placeholder="选择省份" />
        </SelectTrigger>
        <SelectContent>
          {provinces.map((p) => (
            <SelectItem key={p} value={p}>
              {p}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={city} onValueChange={handleCityChange} disabled={!province || cities.length <= 1}>
        <SelectTrigger className="w-full bg-background text-foreground">
          <SelectValue placeholder="选择城市" />
        </SelectTrigger>
        <SelectContent>
          {cities.map((c) => (
            <SelectItem key={c} value={c}>
              {c}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={district} onValueChange={handleDistrictChange} disabled={!city}>
        <SelectTrigger className="w-full bg-background text-foreground">
          <SelectValue placeholder="选择区县" />
        </SelectTrigger>
        <SelectContent>
          {districts.map((d) => (
            <SelectItem key={d} value={d}>
              {d}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
