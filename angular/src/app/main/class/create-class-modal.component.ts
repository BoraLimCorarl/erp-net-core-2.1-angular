import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { ClassServiceProxy, CreateClassInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';


@Component({
    selector: 'createClassModal',
    templateUrl: './create-class-modal.component.html',
    styleUrls: ['./class.component.css']
})
export class CreateClassModalComponent extends AppComponentBase implements OnInit{

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    model: CreateClassInput;
    textPlaceholder: string = this.l("SelectParentClass");

    constructor(
        injector: Injector,
        private _locationService: ClassServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.model = new CreateClassInput();
    }
    
    public show() {
        this.active = true;
        this.modal.show();
    }

    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.model.parentClassId = this.model.classParent ? this.model.parentClassId : null;
        this._locationService.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(null);
                if (bool) {
                    this.reset(form);
                } else {
                    this.close(form);
                }
            });
    }

    private close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
        this.reset(form);
    }

    private onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        if (form.valid) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.model = new CreateClassInput();
        this.isSubmitted = false;
        this.parentLocation = false;
    }
    
}

