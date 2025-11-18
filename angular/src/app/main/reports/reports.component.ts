import { Component, OnInit, Injector, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Title } from '@angular/platform-browser';
import * as _ from 'lodash';
import {
    ReportTemplateServiceProxy, GetReportTemplateOutput,
    AllReport, Status22, CommonLookupServiceProxy, GetReportStatusOutput, ReportCategory,
    Status20,
    Status21
} from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { FilterOption } from '../shared/filter-saction.component';
@Component({
    selector: 'app-reports',
    templateUrl: './reports.component.html',
    styleUrls: ['./reports.component.css'],
    animations: [appModuleAnimation()]
})
export class ReportsComponent extends AppComponentBase implements OnInit {
    activeTap: number = 2;
    loading: boolean;
    reportList: AllReport[] = [];
    reportItems: any;
    moreSetting: boolean;
    reportTypeList: GetReportStatusOutput[] = [];
    reportListSaveTemplate: GetReportTemplateOutput[] = [];
    input: GetReportTemplateInput;
    display: boolean;
    totalCount: number;
    canViewAll: boolean = this.permission.isGranted(PermissionName.tenant.report.viewAllTemplate);
    canViewSaveTemplate: boolean = this.permission.isGranted(PermissionName.tenant.report.viewSaveTemplate);
    innerHeight: number;
    constructor(injector: Injector,
        private _reportTemplate: ReportTemplateServiceProxy,
        private _commomService: CommonLookupServiceProxy,
        private titleService: Title) {
        super(injector);
        this.titleService.setTitle(this.l("Reports") + this.corarlApp);
    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.innerHeight = window.innerHeight - 190;
    }


    ngOnInit() {
        this.innerHeight = window.innerHeight - 190;
        this.getReportTemplate();
        this.input = new GetReportTemplateInput();
        this.input.maxResultCount = 50;
        this.getType();
        if (this.activeTap == 2 && this.canViewSaveTemplate) this.getReportSaveTemplate();
    }

    getType() {
        this._commomService.getReportStatus().subscribe(x => {
            x.map(x => {
                x.code = this.l(x.code);
                this.reportTypeList.push(x);
            });
        });
    }

    getReportTemplate() {
        if (!this.canViewAll) return;
        this.loading = true;
        this._reportTemplate.getReportTemplate()
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.reportList = x;
            });
    }

    getReportSaveTemplate() {
        if (this.reportListSaveTemplate != null && this.reportListSaveTemplate.length > 0) return;
        this.loading = true;
        this.input.skipCount = 0;
        this._reportTemplate.getList(
            this.input.reportCategory,
            this.input.status,
            this.input.filter,
            this.input.sorting,
            this.input.maxResultCount,
            this.input.skipCount
        ).pipe(finalize(() => this.loading = false))
        .subscribe(x => {
            this.reportListSaveTemplate = x.items;
            this.totalCount = x.totalCount;
        });
    }

    loadMoreSaveTemplate() {
        this.loading = true;
        this.input.skipCount = this.reportListSaveTemplate.length;
        this._reportTemplate.getList(
            this.input.reportCategory,
            this.input.status,
            this.input.filter,
            this.input.sorting,
            this.input.maxResultCount,
            this.input.skipCount
        ).pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                x.items.map(x => {
                    this.reportListSaveTemplate.push(x);
                });
            });
    }

    filterSubmit(params: FilterOption): void {
        this.input.filter = params.filter;
       
        if (!this.canViewSaveTemplate) return;
        this.loading = true;
        this.input.skipCount = 0;
        this._reportTemplate.getList(
            this.input.reportCategory,
            this.input.status,
            this.input.filter,
            this.input.sorting,
            this.input.maxResultCount,
            this.input.skipCount
        ).pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.reportListSaveTemplate = x.items;
                this.totalCount = x.totalCount;
                this.display = false;
            });
    }

}

export class reportTemplate {
    name: string;
    route: string;
}

export class GetReportTemplateInput {
    reportCategory: ReportCategory[];
    status: Status21;
    filter: string;
    maxResultCount: number;
    skipCount: number;
    sorting: string;
}
