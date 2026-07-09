package com.example.datetimechecker;

import com.example.datetimechecker.dto.DateTimeRequest;
import com.example.datetimechecker.dto.DateTimeResponse;
import com.example.datetimechecker.service.DateTimeCheckerService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * LAB 3 - Automation test cho hàm CheckDate (Function1 trong Unit Test Case - Lab2).
 * CheckDate tương ứng kết quả isValid() của service.check() (đã bao gồm validate range).
 * Mỗi dòng @CsvSource = 1 test case UTCIDxx.
 * Cột: id, day, month, year, expected (true = ngày hợp lệ).
 */
class CheckDateTest {

    private DateTimeCheckerService service;

    @BeforeEach
    void setUp() {
        service = new DateTimeCheckerService();
    }

    @ParameterizedTest(name = "{0}: CheckDate({1}/{2}/{3}) = {4}")
    @CsvSource({
        "UTCID01, 29,  2, 2000, true",   // 29/2/2000 nhuận (chia hết 400) -> hợp lệ
        "UTCID02, 29,  2, 2009, false",  // 2009 không nhuận -> 29/2 sai
        "UTCID03, 31,  2, 2020, false",  // tháng 2 không bao giờ có 31
        "UTCID04, 30,  4, 2020, true",   // tháng 4 có 30 ngày
        "UTCID05, 31,  3, 2009, true",   // tháng 3 có 31 ngày
        "UTCID06, 29,  2, 2020, true",   // 2020 nhuận
        "UTCID07, 29,  3, 2000, true",   // 29/3 hợp lệ
        "UTCID08, 30,  4, 2009, true",   // 30/4 hợp lệ
        "UTCID09, 31,  3, 2020, true",   // 31/3 hợp lệ
        "UTCID10, 30,  2, 2000, false",  // tháng 2 tối đa 29
        "UTCID11, 31,  4, 2020, false",  // tháng 4 chỉ 30 ngày
        "UTCID12, 29,  2, 2021, false",  // 2021 không nhuận
        "UTCID13,  0,  1,  999, false",  // day=0 và year ngoài range 1000-3000
        "UTCID14,  1, 13,  999, false",  // month=13 không hợp lệ
        "UTCID15,  1,  2,  999, false"   // day=1, month=2, year ngoài range -> invalid
    })
    void checkDate(String id, int day, int month, int year, boolean expected) {
        DateTimeResponse res = service.check(new DateTimeRequest(
            String.valueOf(day), String.valueOf(month), String.valueOf(year)));
        assertEquals(expected, res.isValid(),
            id + " thất bại - message: " + res.getMessage());
    }
}
