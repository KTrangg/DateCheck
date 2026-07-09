package com.example.datetimechecker;

import com.example.datetimechecker.service.DateTimeCheckerService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * LAB 3 - Automation test cho hàm DayInMonth (Function2 trong Unit Test Case - Lab2).
 * Mỗi dòng @CsvSource = 1 test case UTCIDxx, map đúng dữ liệu trong file Excel Lab2.
 * Cột: id, month, year, expected (số ngày của tháng).
 */
class DayInMonthTest {

    private DateTimeCheckerService service;

    @BeforeEach
    void setUp() {
        service = new DateTimeCheckerService();
    }

    @ParameterizedTest(name = "{0}: dayInMonth(month={1}, year={2}) = {3}")
    @CsvSource({
        "UTCID01,  1, 2020, 31",   // tháng 1 -> 31
        "UTCID02,  2, 2021, 28",   // tháng 2, không nhuận -> 28
        "UTCID03,  2, 2019, 28",   // tháng 2, không nhuận -> 28
        "UTCID04, 15, 2021,  0",   // tháng không hợp lệ -> 0
        "UTCID05,  2, 2020, 29",   // tháng 2, năm nhuận -> 29
        "UTCID06,  2, 1300, 28",   // 1300 chia hết 100 nhưng không 400 -> không nhuận -> 28
        "UTCID07,  2, 2026, 28",   // tháng 2, không nhuận -> 28
        "UTCID08,  2, 1000, 28",   // 1000 không nhuận -> 28
        "UTCID09,  4, 2019, 30",   // tháng 4 -> 30
        "UTCID10, -8, 2026,  0",   // tháng âm (không hợp lệ) -> 0
        "UTCID11,  2, 1000, 28",   // tháng 2, không nhuận -> 28
        "UTCID12,  1, 2019, 31",   // tháng 1 -> 31
        "UTCID13,  3, 2026, 31",   // tháng 3 -> 31
        "UTCID14, 15, 1000,  0",   // tháng không hợp lệ -> 0
        "UTCID15,  0, 1900,  0"    // tháng rỗng/null (biểu diễn bằng 0) -> 0
    })
    void dayInMonth(String id, int month, int year, int expected) {
        assertEquals(expected, service.dayInMonth(month, year),
            id + " thất bại: dayInMonth(" + month + ", " + year + ")");
    }
}
