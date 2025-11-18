import { Component, Injector, OnInit } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { TimingServiceProxy, TestTimeInput } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment';

@Component({
    selector: 'app-test-time',
    templateUrl: './test-time.component.html',
    styleUrls: ['./test-time.component.css'],
    animations: [appModuleAnimation()]
})
export class TestTimeComponent extends AppComponentBase implements OnInit {

    loading: boolean;

    constructor(
        injector: Injector,
        private _timingService: TimingServiceProxy,
    )
    {
        super(injector);
    }

    ngOnInit() {

    }

    test() {
        this.loading = true;

        let date = new Date();
        let input = new TestTimeInput();
        input.dateTime = moment(date);
        input.convertedDateTime = moment(this.toUTCDate(date));

        this._timingService.testTime(input)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.message.success("Time : " + result.dateTime + "<br>Converted Time : " + result.convertedDateTime , "Test Time", true);
            });
    }

}
