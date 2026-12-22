-- Copyright (c) 2026 Probo Inc <hello@probo.com>.
--
-- Permission is hereby granted, free of charge, to any person obtaining a copy
-- of this software and associated documentation files (the "Software"), to deal
-- in the Software without restriction, including without limitation the rights
-- to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
-- copies of the Software, and to permit persons to whom the Software is
-- furnished to do so, subject to the following conditions:
--
-- The above copyright notice and this permission notice shall be included in
-- all copies or substantial portions of the Software.
--
-- THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
-- IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
-- FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
-- AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
-- LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
-- OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
-- SOFTWARE.

ALTER TABLE malaysia_pdpa_breach_incidents
    ADD COLUMN phased_information_required BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN phased_information_submitted_at TIMESTAMP WITH TIME ZONE,
    ADD COLUMN phased_information_submission_reference TEXT,
    ADD COLUMN phased_information_submission_evidence TEXT,
    ADD CONSTRAINT malaysia_pdpa_breach_phased_information_complete
        CHECK (
            (
                NOT phased_information_required
                AND phased_information_submitted_at IS NULL
                AND phased_information_submission_reference IS NULL
                AND phased_information_submission_evidence IS NULL
            )
            OR (
                phased_information_required
                AND (
                    (
                        phased_information_submitted_at IS NULL
                        AND phased_information_submission_reference IS NULL
                        AND phased_information_submission_evidence IS NULL
                    )
                    OR (
                        phased_information_submitted_at IS NOT NULL
                        AND phased_information_submission_reference IS NOT NULL
                        AND phased_information_submission_evidence IS NOT NULL
                    )
                )
            )
        ),
    ADD CONSTRAINT malaysia_pdpa_breach_phased_information_after_notification
        CHECK (
            phased_information_submitted_at IS NULL
            OR (
                commissioner_notified_at IS NOT NULL
                AND phased_information_submitted_at >= commissioner_notified_at
            )
        );
