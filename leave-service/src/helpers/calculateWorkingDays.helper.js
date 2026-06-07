export const calculateWorkingDays = (startDate, endDate) => {
  let totalDays = 0;
  const currentDate = new Date(startDate);

  while (currentDate <= endDate) {
    const day = currentDate.getDay();

    // Skip Sunday (0) and Saturday (6)
    if (day !== 0 && day !== 6) {
      totalDays++;
    }

    currentDate.setDate(currentDate.getDate() + 1);
  }

  return totalDays;
};
