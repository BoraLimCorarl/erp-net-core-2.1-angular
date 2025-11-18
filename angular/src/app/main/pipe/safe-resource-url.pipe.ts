import { PipeTransform, Pipe } from "@node_modules/@angular/core";
import { DomSanitizer, SafeResourceUrl } from "@node_modules/@angular/platform-browser";

@Pipe({ name: 'safeResourceUrl' })
export class SafeUrlPipe implements PipeTransform {
    constructor(private readonly sanitizer: DomSanitizer) { }

    public transform(url: string): SafeResourceUrl {
        return this.sanitizer.bypassSecurityTrustResourceUrl(url);
    }
}
